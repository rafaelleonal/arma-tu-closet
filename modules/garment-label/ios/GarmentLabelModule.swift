import ExpoModulesCore

#if DEBUG || TENUE_SHOPPING_BETA
import Vision
import ImageIO
import Foundation
import CoreImage
import UniformTypeIdentifiers

/// Local readers for Debug and the explicit shopping beta. Cutouts stay in the session cache.
public class GarmentLabelModule: Module {
  public func definition() -> ModuleDefinition {
    Name("GarmentLabel")
    Function("isAvailable") { true }
    Function("canCutout") { () -> Bool in
      if #available(iOS 17.0, *) { return true }
      return false
    }
    AsyncFunction("purchaseCutout") { (uri: String) throws -> [String: Any] in
      do {
        guard #available(iOS 17.0, *),
          let cache = self.appContext?.config.cacheDirectory
        else { throw ReaderError.invalidPhoto }
        return try Self.cutout(uri, cache: cache)
      } catch {
        throw Exception(name: "PurchaseCutoutFailed", description: "PurchaseCutoutFailed")
      }
    }
    AsyncFunction("readLabel") { (uri: String) throws -> [String] in
      do {
        guard let cache = self.appContext?.config.cacheDirectory
        else { throw ReaderError.invalidPhoto }
        return try Self.recognize(uri, cache: cache)
      } catch {
        // Do not include input paths, provider errors or recognized text.
        throw Exception(name: "LabelReaderFailed", description: "LabelReaderFailed")
      }
    }
  }

  private static func recognize(_ uri: String, cache: URL) throws -> [String] {
    let input = try sessionFile(uri, cache: cache)
    guard let source = CGImageSourceCreateWithURL(input as CFURL, nil),
      CGImageSourceGetCount(source) == 1,
      let properties = CGImageSourceCopyPropertiesAtIndex(source, 0, nil) as? [CFString: Any],
      let width = properties[kCGImagePropertyPixelWidth] as? Int,
      let height = properties[kCGImagePropertyPixelHeight] as? Int,
      width > 0, height > 0, width <= 20000, height <= 20000,
      width * height <= 80000000
    else { throw ReaderError.invalidPhoto }
    // ImageIO applies EXIF orientation while decoding into a bounded bitmap.
    let options: [CFString: Any] = [
      kCGImageSourceCreateThumbnailFromImageAlways: true,
      kCGImageSourceCreateThumbnailWithTransform: true,
      kCGImageSourceThumbnailMaxPixelSize: 2400,
      kCGImageSourceShouldCacheImmediately: true
    ]
    guard let image = CGImageSourceCreateThumbnailAtIndex(source, 0, options as CFDictionary)
    else { throw ReaderError.invalidPhoto }
    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .accurate
    request.recognitionLanguages = ["es-ES", "en-US"]
    // Brand names and model codes should not be silently spell-corrected.
    request.usesLanguageCorrection = false
    try VNImageRequestHandler(cgImage: image, orientation: .up).perform([request])
    return (request.results ?? []).prefix(100).compactMap { observation in
      guard let candidate = observation.topCandidates(1).first, candidate.confidence >= 0.3
      else { return nil }
      let line = candidate.string.trimmingCharacters(in: .whitespacesAndNewlines)
      return line.isEmpty ? nil : String(line.prefix(500))
    }
  }

  private static func sessionFile(_ uri: String, cache: URL, purchase: Bool = false) throws -> URL {
    guard let input = URL(string: uri), input.isFileURL,
      input.host == nil || input.host == "",
      input.query == nil, input.fragment == nil, cache.isFileURL
    else { throw ReaderError.invalidPhoto }
    let folder = cache.standardizedFileURL.resolvingSymlinksInPath()
      .appendingPathComponent("try-on", isDirectory: true)
    guard folder.resolvingSymlinksInPath().path == folder.path,
      try folder.resourceValues(forKeys: [.isSymbolicLinkKey]).isSymbolicLink == false
    else { throw ReaderError.invalidPhoto }
    let normalized = input.standardizedFileURL
    let resolved = normalized.resolvingSymlinksInPath()
    let originalValues = try normalized.resourceValues(forKeys: [.isSymbolicLinkKey])
    guard input.path == normalized.path, input.user == nil, input.password == nil,
      input.port == nil, originalValues.isSymbolicLink == false,
      normalized.deletingLastPathComponent().resolvingSymlinksInPath().path == folder.path,
      resolved.deletingLastPathComponent().path == folder.path,
      resolved.lastPathComponent.range(
        of: purchase ? "^[0-9]+-[a-z0-9]+\\.(jpg|png|webp|heic)$" : "^label-[0-9]+-[a-z0-9]+\\.(jpg|png|webp|heic)$",
        options: .regularExpression) != nil
    else { throw ReaderError.invalidPhoto }
    let values = try resolved.resourceValues(forKeys: [.isRegularFileKey, .fileSizeKey])
    guard values.isRegularFile == true, let size = values.fileSize,
      size > 0, size <= 20 * 1024 * 1024
    else { throw ReaderError.invalidPhoto }
    return resolved
  }

  @available(iOS 17.0, *)
  private static func cutout(_ uri: String, cache: URL) throws -> [String: Any] {
    let input = try sessionFile(uri, cache: cache, purchase: true)
    guard let source = CGImageSourceCreateWithURL(input as CFURL, nil),
      CGImageSourceGetCount(source) == 1,
      let properties = CGImageSourceCopyPropertiesAtIndex(source, 0, nil) as? [CFString: Any],
      let width = properties[kCGImagePropertyPixelWidth] as? Int,
      let height = properties[kCGImagePropertyPixelHeight] as? Int,
      width > 0, height > 0, width <= 20000, height <= 20000,
      width * height <= 80000000
    else { throw ReaderError.invalidPhoto }
    let options: [CFString: Any] = [
      kCGImageSourceCreateThumbnailFromImageAlways: true,
      kCGImageSourceCreateThumbnailWithTransform: true,
      kCGImageSourceThumbnailMaxPixelSize: 1600,
      kCGImageSourceShouldCacheImmediately: true
    ]
    guard let image = CGImageSourceCreateThumbnailAtIndex(source, 0, options as CFDictionary)
    else { throw ReaderError.invalidPhoto }
    let handler = VNImageRequestHandler(cgImage: image, orientation: .up)
    // The person is not the product: only the part of them that wears the piece is kept.
    let people = VNDetectHumanRectanglesRequest()
    let faces = VNDetectFaceRectanglesRequest()
    try handler.perform([people, faces])
    if !(people.results ?? []).isEmpty || !(faces.results ?? []).isEmpty {
      return ["worn": try worn(image, input: input, uri: uri, cache: cache)]
    }
    let request = VNGenerateForegroundInstanceMaskRequest()
    try handler.perform([request])
    guard let result = request.results?.first, result.allInstances.count == 1
    else { throw ReaderError.invalidPhoto }
    let buffer = try result.generateMaskedImage(
      ofInstances: result.allInstances, from: handler, croppedToInstancesExtent: true)
    let cut = CIImage(cvPixelBuffer: buffer)
    guard cut.extent.width >= 40, cut.extent.height >= 40,
      cut.extent.width * cut.extent.height >= CGFloat(image.width * image.height) * 0.015,
      cut.extent.width * cut.extent.height < CGFloat(image.width * image.height) * 0.92,
      let cg = CIContext().createCGImage(cut, from: cut.extent),
      hasUsefulTransparency(cg)
    else { throw ReaderError.invalidPhoto }
    let written = try write([cg], input: input, uri: uri, cache: cache)[0]
    var response: [String: Any] = ["uri": written]
    if let color = GarmentColor.dominant(cg) { response["color"] = color }
    if let evidence = categoryEvidence(cg) { response["classifications"] = evidence }
    return response
  }

  /// One cut-out per category the person may be looking at; the app keeps the one it needs.
  @available(iOS 17.0, *)
  private static func worn(
    _ image: CGImage, input: URL, uri: String, cache: URL
  ) throws -> [String: [String: Any]] {
    let pieces = try WornPiece.pieces(in: image)
    let files = try write(pieces.map(\.image), input: input, uri: uri, cache: cache)
    return Dictionary(uniqueKeysWithValues: zip(pieces, files).map { piece, file in
      var value: [String: Any] = ["uri": file]
      if let color = piece.color { value["color"] = color }
      return (piece.category, value)
    })
  }

  /// All of them or none: a failure halfway leaves no file behind.
  private static func write(
    _ images: [CGImage], input: URL, uri: String, cache: URL
  ) throws -> [String] {
    // Revalidate ownership after processing, before writing next to the original.
    guard try sessionFile(uri, cache: cache, purchase: true) == input,
      let original = URL(string: uri)
    else { throw ReaderError.invalidPhoto }
    var outputs: [URL] = []
    var completed = false
    defer { if !completed { outputs.forEach { try? FileManager.default.removeItem(at: $0) } } }
    for image in images {
      let output = input.deletingLastPathComponent()
        .appendingPathComponent("cutout-\(UUID().uuidString).png")
      outputs.append(output)
      guard let destination = CGImageDestinationCreateWithURL(
        output as CFURL, UTType.png.identifier as CFString, 1, nil)
      else { throw ReaderError.invalidPhoto }
      CGImageDestinationAddImage(destination, image, nil)
      guard CGImageDestinationFinalize(destination) else { throw ReaderError.invalidPhoto }
    }
    completed = true
    // Preserve the caller's cache URL spelling (/var versus /private/var).
    // The actual destination above is still the verified, resolved cache folder.
    return outputs.map {
      original.deletingLastPathComponent()
        .appendingPathComponent($0.lastPathComponent).absoluteString
    }
  }

  // Classify only the validated isolated product. Failure never discards its cutout.
  // Identifiers are interpreted by the pure, tested allowlist on the JS side.
  private static func categoryEvidence(_ image: CGImage) -> [[String: Any]]? {
    let request = VNClassifyImageRequest()
    // Pin the taxonomy; unsupported revisions simply leave the proposal absent.
    request.revision = VNClassifyImageRequestRevision1
    do {
      try VNImageRequestHandler(cgImage: image, orientation: .up).perform([request])
      return (request.results ?? []).map {
        ["identifier": $0.identifier, "confidence": Double($0.confidence)]
      }
    } catch { return nil }
  }

  private static func hasUsefulTransparency(_ image: CGImage) -> Bool {
    let side = 128
    guard let context = CGContext(data: nil, width: side, height: side,
      bitsPerComponent: 8, bytesPerRow: side * 4, space: CGColorSpaceCreateDeviceRGB(),
      bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue), let data = context.data
    else { return false }
    context.clear(CGRect(x: 0, y: 0, width: side, height: side))
    context.draw(image, in: CGRect(x: 0, y: 0, width: side, height: side))
    let pixels = data.assumingMemoryBound(to: UInt8.self)
    var opaque = 0
    var transparent = 0
    for index in 0..<(side * side) {
      let alpha = pixels[index * 4 + 3]
      if alpha >= 240 { opaque += 1 }
      if alpha <= 15 { transparent += 1 }
    }
    // Fail closed for empty masks, wisps and rectangular screenshot-sized masks.
    return opaque > side * side / 10 && transparent > side * side / 20
  }

  private enum ReaderError: Error { case invalidPhoto }
}
#else
// Expo's generated provider references this class in every configuration.
// Release without the explicit shopping beta has no Name, functions or Vision implementation.
public class GarmentLabelModule: Module {}
#endif
