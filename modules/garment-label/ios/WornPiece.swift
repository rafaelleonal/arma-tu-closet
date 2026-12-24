#if DEBUG || TENUE_SHOPPING_BETA
import CoreGraphics
import CoreImage
import Vision

/// Stores photograph clothes on people. Keeps the part of the body that wears each kind of piece,
/// without the background and without the face. It has no Expo imports, so it also runs on a Mac.
@available(iOS 17.0, macOS 14.0, *)
enum WornPiece {
  struct Piece {
    let category: String
    let image: CGImage
    let color: String?
  }
  private enum WornError: Error { case unclear }
  private typealias Joint = VNHumanBodyPoseObservation.JointName

  static func pieces(in image: CGImage) throws -> [Piece] {
    let handler = VNImageRequestHandler(cgImage: image, orientation: .up)
    let poses = VNDetectHumanBodyPoseRequest()
    let faces = VNDetectFaceRectanglesRequest()
    let masks = VNGeneratePersonInstanceMaskRequest()
    try handler.perform([poses, faces, masks])
    let size = CGSize(width: image.width, height: image.height)
    let bodies = (poses.results ?? []).map { Body($0, size: size) }
      .sorted { $0.area > $1.area }
    // With two people of the same size there is no telling which one wears the piece.
    guard let body = bodies.first, body.area > 0,
      bodies.count == 1 || body.area >= bodies[1].area * 1.6,
      let mask = masks.results?.first, let instance = owner(of: body, in: mask, size: size)
    else { throw WornError.unclear }
    let buffer = try mask.generateMaskedImage(
      ofInstances: [instance], from: handler, croppedToInstancesExtent: false)
    let cut = CIImage(cvPixelBuffer: buffer)
    guard let person = CIContext().createCGImage(cut, from: cut.extent),
      let extent = visibleBounds(person)
    else { throw WornError.unclear }
    let chins = (faces.results ?? []).map { face -> CGRect in
      let box = face.boundingBox
      return CGRect(
        x: box.minX * size.width, y: (1 - box.maxY) * size.height,
        width: box.width * size.width, height: box.height * size.height)
    }.filter { body.frame.insetBy(dx: -body.frame.width * 0.2, dy: -size.height).contains(
      CGPoint(x: $0.midX, y: $0.midY)) }.map(\.maxY)
    let found = regions(body, extent: extent, chin: chins.max()).compactMap { region -> Piece? in
      guard let part = person.cropping(to: region.area.integral),
        let bounds = visibleBounds(part),
        bounds.width >= 64, bounds.height >= 64,
        bounds.width * bounds.height >= size.width * size.height * 0.01,
        let piece = part.cropping(to: bounds)
      else { return nil }
      let sample = region.sample.flatMap { person.cropping(to: $0.integral) } ?? piece
      return Piece(category: region.category, image: piece, color: GarmentColor.dominant(sample))
    }
    guard !found.isEmpty else { throw WornError.unclear }
    return found
  }

  private struct Region {
    let category: String
    let area: CGRect
    /// Where the color is read. An open jacket shows what is under it, so it uses the whole piece.
    let sample: CGRect?
  }

  private static func regions(_ body: Body, extent: CGRect, chin: CGFloat?) -> [Region] {
    var result: [Region] = []
    func add(_ category: String, _ top: CGFloat, _ bottom: CGFloat, _ sample: CGRect? = nil) {
      let from = max(top, extent.minY), to = min(bottom, extent.maxY)
      guard to - from >= 64 else { return }
      result.append(Region(
        category: category,
        area: CGRect(x: extent.minX, y: from, width: extent.width, height: to - from),
        sample: sample))
    }
    if let shoulder = body.level([.leftShoulder, .rightShoulder]) {
      // A photo cut above the hips still shows the whole top.
      let hip = body.level([.leftHip, .rightHip]) ?? extent.maxY
      let torso = hip - shoulder
      if torso >= 64 {
        let neck = max(shoulder - torso * 0.3, chin ?? 0)
        let chest = body.column([.leftShoulder, .rightShoulder]).map {
          CGRect(x: $0.lowerBound, y: shoulder + torso * 0.2,
            width: $0.upperBound - $0.lowerBound, height: torso * 0.65)
        }
        let knee = body.level([.leftKnee, .rightKnee]) ?? extent.maxY
        let ankle = body.level([.leftAnkle, .rightAnkle]) ?? extent.maxY
        add("top", neck, hip + torso * 0.1, chest)
        add("layer", neck, hip + max(torso * 0.1, (knee - hip) * 0.4))
        // Without the knees there is no telling where a dress ends.
        if body.level([.leftKnee, .rightKnee]) != nil { add("one-piece", neck, ankle, chest) }
      }
    }
    if let hip = body.level([.leftHip, .rightHip]),
      body.level([.leftKnee, .rightKnee]) != nil {
      let end = body.level([.leftAnkle, .rightAnkle])
      let leg = (end ?? extent.maxY) - hip
      add("bottom", hip - leg * 0.1, (end ?? extent.maxY) + leg * 0.03)
      if let end {
        // The color comes from below the ankle: above it there are pants.
        let foot = CGRect(
          x: extent.minX, y: end, width: extent.width, height: max(1, extent.maxY - end))
        add("shoes", end - leg * 0.12, extent.maxY, foot)
      }
    }
    return result
  }

  private struct Body {
    let points: [Joint: CGPoint]
    let frame: CGRect
    var area: CGFloat { frame.width * frame.height }

    init(_ pose: VNHumanBodyPoseObservation, size: CGSize) {
      let all = (try? pose.recognizedPoints(.all)) ?? [:]
      points = all.filter { $0.value.confidence >= 0.3 }.mapValues {
        CGPoint(x: $0.x * size.width, y: (1 - $0.y) * size.height)
      }
      let xs = points.values.map(\.x), ys = points.values.map(\.y)
      frame = CGRect(
        x: xs.min() ?? 0, y: ys.min() ?? 0,
        width: (xs.max() ?? 0) - (xs.min() ?? 0), height: (ys.max() ?? 0) - (ys.min() ?? 0))
    }
    func level(_ joints: [Joint]) -> CGFloat? {
      let found = joints.compactMap { points[$0]?.y }
      return found.isEmpty ? nil : found.reduce(0, +) / CGFloat(found.count)
    }
    /// The middle of the body between two joints, away from the arms and the background.
    func column(_ joints: [Joint]) -> ClosedRange<CGFloat>? {
      let found = joints.compactMap { points[$0]?.x }
      guard found.count == 2, let left = found.min(), let right = found.max(),
        right - left >= 24
      else { return nil }
      let inset = (right - left) * 0.12
      return (left + inset)...(right - inset)
    }
  }

  /// The mask that most joints fall on.
  private static func owner(
    of body: Body, in mask: VNInstanceMaskObservation, size: CGSize
  ) -> Int? {
    let labels = mask.instanceMask
    CVPixelBufferLockBaseAddress(labels, .readOnly)
    defer { CVPixelBufferUnlockBaseAddress(labels, .readOnly) }
    guard CVPixelBufferGetPixelFormatType(labels) == kCVPixelFormatType_OneComponent8,
      let base = CVPixelBufferGetBaseAddress(labels)
    else { return nil }
    let width = CVPixelBufferGetWidth(labels), height = CVPixelBufferGetHeight(labels)
    let row = CVPixelBufferGetBytesPerRow(labels)
    var votes: [Int: Int] = [:]
    for point in body.points.values {
      let x = Int(point.x / size.width * CGFloat(width))
      let y = Int(point.y / size.height * CGFloat(height))
      guard (0..<width).contains(x), (0..<height).contains(y) else { continue }
      let label = Int(base.load(fromByteOffset: y * row + x, as: UInt8.self))
      if mask.allInstances.contains(label) { votes[label, default: 0] += 1 }
    }
    return votes.max { $0.value < $1.value }?.key
  }

  /// What is left after trimming the transparent border.
  private static func visibleBounds(_ image: CGImage) -> CGRect? {
    let scale = min(1, 400 / CGFloat(max(image.width, image.height)))
    let width = max(1, Int(CGFloat(image.width) * scale))
    let height = max(1, Int(CGFloat(image.height) * scale))
    guard let context = CGContext(
      data: nil, width: width, height: height, bitsPerComponent: 8, bytesPerRow: width * 4,
      space: CGColorSpaceCreateDeviceRGB(),
      bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue), let data = context.data
    else { return nil }
    context.clear(CGRect(x: 0, y: 0, width: width, height: height))
    context.draw(image, in: CGRect(x: 0, y: 0, width: width, height: height))
    let pixels = data.assumingMemoryBound(to: UInt8.self)
    var left = width, right = -1, top = height, bottom = -1
    for y in 0..<height {
      for x in 0..<width where pixels[(y * width + x) * 4 + 3] > 40 {
        left = min(left, x); right = max(right, x)
        top = min(top, y); bottom = max(bottom, y)
      }
    }
    guard right >= left, bottom >= top else { return nil }
    return CGRect(
      x: CGFloat(left) / scale, y: CGFloat(top) / scale,
      width: CGFloat(right - left + 1) / scale, height: CGFloat(bottom - top + 1) / scale)
      .intersection(CGRect(x: 0, y: 0, width: image.width, height: image.height)).integral
  }
}
#endif
