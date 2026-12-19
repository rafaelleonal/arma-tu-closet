import ExpoModulesCore
import Vision
import CoreImage
import ImageIO
import UniformTypeIdentifiers

/// Removes the background of a local photo with Apple Vision subject lifting (iOS 17+).
/// Runs only on the device; the photo never leaves it. Returns a PNG file URL inside the app's documents.
public class SubjectCutoutModule: Module {
  public func definition() -> ModuleDefinition {
    Name("SubjectCutout")

    AsyncFunction("photoBrightness") { (uri: String) -> Double? in
      PortraitGuide.brightness(uri)
    }

    AsyncFunction("portraitAnchors") { (uri: String) throws -> [String: Double]? in
      try PortraitGuide.anchors(uri)
    }

    // Return normalized top-left coordinates only. No mask, image or file is saved.
    AsyncFunction("bodyBounds") { (uri: String) throws -> [String: Double]? in
      guard #available(iOS 15.0, *),
        let input = URL(string: uri), input.isFileURL,
        let source = CGImageSourceCreateWithURL(input as CFURL, nil)
      else { return nil }
      let options: [CFString: Any] = [
        kCGImageSourceCreateThumbnailFromImageAlways: true,
        kCGImageSourceCreateThumbnailWithTransform: true,
        kCGImageSourceThumbnailMaxPixelSize: 1024
      ]
      guard let image = CGImageSourceCreateThumbnailAtIndex(source, 0, options as CFDictionary)
      else { return nil }
      let request = VNDetectHumanRectanglesRequest()
      request.revision = VNDetectHumanRectanglesRequestRevision2
      request.upperBodyOnly = false
      try VNImageRequestHandler(cgImage: image).perform([request])
      guard let people = request.results, people.count == 1,
        let person = people.first, person.confidence >= 0.5, !person.upperBodyOnly
      else { return nil }
      let box = person.boundingBox
      return ["x": Double(box.minX), "y": Double(1 - box.maxY),
              "width": Double(box.width), "height": Double(box.height)]
    }

    Function("isAvailable") { () -> Bool in
      if #available(iOS 17.0, *) { return true }
      return false
    }

    AsyncFunction("removeBackground") { (uri: String, maxSide: Double) throws -> [String: Any] in
      guard #available(iOS 17.0, *) else {
        throw Exception(name: "Unsupported", description: "Quitar fondo requiere iOS 17 o posterior.")
      }
      guard let input = URL(string: uri), input.isFileURL else {
        throw Exception(name: "InvalidUri", description: "Elige una foto guardada en este dispositivo.")
      }
      guard let image = CIImage(contentsOf: input, options: [.applyOrientationProperty: true]) else {
        throw Exception(name: "Unreadable", description: "No pudimos leer la foto.")
      }
      // Vision cannot run this request in the iOS Simulator ("Could not create inference context"); test on a device.
      let request = VNGenerateForegroundInstanceMaskRequest()
      let handler = VNImageRequestHandler(ciImage: image)
      do {
        try handler.perform([request])
      } catch {
        throw Exception(name: "Vision", description: "No pudimos quitar el fondo de esta foto.")
      }
      guard let result = request.results?.first, !result.allInstances.isEmpty else {
        throw Exception(name: "NoSubject", description: "No encontramos una prenda clara en la foto. Prueba con fondo liso y buena luz.")
      }
      let buffer: CVPixelBuffer
      do {
        buffer = try result.generateMaskedImage(ofInstances: result.allInstances, from: handler, croppedToInstancesExtent: true)
      } catch {
        throw Exception(name: "Vision", description: "No pudimos quitar el fondo de esta foto.")
      }
      var cut = CIImage(cvPixelBuffer: buffer)
      let longest = max(cut.extent.width, cut.extent.height)
      if maxSide > 0 && longest > CGFloat(maxSide) {
        let scale = CGFloat(maxSide) / longest
        cut = cut.transformed(by: CGAffineTransform(scaleX: scale, y: scale))
      }
      let context = CIContext()
      guard let cg = context.createCGImage(cut, from: cut.extent) else {
        throw Exception(name: "Encode", description: "No pudimos preparar el recorte.")
      }
      let folder = try FileManager.default.url(for: .documentDirectory, in: .userDomainMask, appropriateFor: nil, create: true)
        .appendingPathComponent("wardrobe", isDirectory: true)
      try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
      let output = folder.appendingPathComponent("cutout-\(UUID().uuidString).png")
      guard let destination = CGImageDestinationCreateWithURL(output as CFURL, UTType.png.identifier as CFString, 1, nil) else {
        throw Exception(name: "Encode", description: "No pudimos guardar el recorte.")
      }
      CGImageDestinationAddImage(destination, cg, nil)
      guard CGImageDestinationFinalize(destination) else {
        throw Exception(name: "Encode", description: "No pudimos guardar el recorte.")
      }
      return ["uri": output.absoluteString, "width": cg.width, "height": cg.height]
    }
  }
}

// Read only a bounded, orientation-corrected thumbnail. Never write a face or landmark to disk.
private enum PortraitGuide {
  static func thumbnail(_ uri: String, side: Int) -> CGImage? {
    guard let url = URL(string: uri), url.isFileURL,
          let source = CGImageSourceCreateWithURL(url as CFURL, nil) else { return nil }
    let options: [CFString: Any] = [
      kCGImageSourceCreateThumbnailFromImageAlways: true,
      kCGImageSourceCreateThumbnailWithTransform: true,
      kCGImageSourceThumbnailMaxPixelSize: side
    ]
    return CGImageSourceCreateThumbnailAtIndex(source, 0, options as CFDictionary)
  }

  static func brightness(_ uri: String) -> Double? {
    guard let image = thumbnail(uri, side: 32),
          let context = CGContext(data: nil, width: 32, height: 32, bitsPerComponent: 8,
                                  bytesPerRow: 32, space: CGColorSpaceCreateDeviceGray(),
                                  bitmapInfo: CGImageAlphaInfo.none.rawValue),
          let data = context.data else { return nil }
    context.draw(image, in: CGRect(x: 0, y: 0, width: 32, height: 32))
    let pixels = data.assumingMemoryBound(to: UInt8.self)
    return Double((0..<1024).reduce(0) { $0 + Int(pixels[$1]) }) / 1024
  }

  static func anchors(_ uri: String) throws -> [String: Double]? {
    guard let image = thumbnail(uri, side: 1280) else { return nil }
    let request = VNDetectFaceLandmarksRequest()
    try VNImageRequestHandler(cgImage: image).perform([request])
    guard let faces = request.results, faces.count == 1,
          let face = faces.first, face.confidence >= 0.75,
          face.boundingBox.width * CGFloat(image.width) >= 80,
          let yaw = face.yaw, abs(yaw.doubleValue) < 0.45,
          let marks = face.landmarks, let outline = marks.faceContour,
          let left = marks.leftEyebrow, let right = marks.rightEyebrow else { return nil }
    let size = CGSize(width: image.width, height: image.height)
    let eyebrows = [left, right].map { $0.pointsInImage(imageSize: size) }
    guard let a = eyebrows[0].min(by: { abs($0.x - size.width * face.boundingBox.midX) < abs($1.x - size.width * face.boundingBox.midX) }),
          let b = eyebrows[1].min(by: { abs($0.x - size.width * face.boundingBox.midX) < abs($1.x - size.width * face.boundingBox.midX) }),
          let chin = outline.pointsInImage(imageSize: size).min(by: { $0.y < $1.y }) else { return nil }
    return ["browX": Double((a.x + b.x) / (2 * size.width)),
            "browY": Double(1 - (a.y + b.y) / (2 * size.height)),
            "chinX": Double(chin.x / size.width), "chinY": Double(1 - chin.y / size.height),
            "ratio": Double(image.width) / Double(image.height)]
  }
}
