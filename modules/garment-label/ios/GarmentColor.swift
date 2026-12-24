#if DEBUG || TENUE_SHOPPING_BETA
import CoreGraphics

/// The color of an isolated garment, or nothing when it is not clear enough.
enum GarmentColor {
  static func dominant(_ image: CGImage) -> String? {
    let side = 96
    guard let context = CGContext(data: nil, width: side, height: side,
      bitsPerComponent: 8, bytesPerRow: side * 4, space: CGColorSpaceCreateDeviceRGB(),
      bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue), let data = context.data
    else { return nil }
    context.clear(CGRect(x: 0, y: 0, width: side, height: side))
    context.draw(image, in: CGRect(x: 0, y: 0, width: side, height: side))
    let pixels = data.assumingMemoryBound(to: UInt8.self)
    var counts: [String: Int] = [:]
    var samples = 0
    for index in 0..<(side * side) {
      let offset = index * 4
      // Ignore transparent background and feathered edges, including their RGB.
      guard pixels[offset + 3] >= 250 else { continue }
      samples += 1
      if let color = pixelColor(
        Double(pixels[offset]) / 255, Double(pixels[offset + 1]) / 255,
        Double(pixels[offset + 2]) / 255) {
        counts[color, default: 0] += 1
      }
    }
    let ranked = counts.sorted { $0.value > $1.value }
    guard samples >= 150, let first = ranked.first,
      Double(first.value) / Double(samples) >= 0.65,
      first.value >= (ranked.dropFirst().first?.value ?? 0) * 2
    else { return nil }
    return first.key
  }

  // Deliberately leave boundaries and poorly lit chromatic pixels unclassified.
  private static func pixelColor(_ red: Double, _ green: Double, _ blue: Double) -> String? {
    let high = max(red, green, blue)
    let low = min(red, green, blue)
    let delta = high - low
    let saturation = high > 0 ? delta / high : 0
    if high < 0.12 { return saturation < 0.22 ? "negro" : nil }
    if saturation < 0.12 {
      if low > 0.85 { return "blanco" }
      if high > 0.22 && high < 0.78 { return "gris" }
      return nil
    }
    guard saturation >= 0.3, high >= 0.2 else { return nil }
    var hue: Double
    if high == red { hue = 60 * ((green - blue) / delta) }
    else if high == green { hue = 60 * ((blue - red) / delta + 2) }
    else { hue = 60 * ((red - green) / delta + 4) }
    if hue < 0 { hue += 360 }
    switch hue {
    case 0..<12, 350...360: return "rojo"
    case 20..<42:
      if high < 0.65 { return "cafe" }
      return saturation > 0.65 ? "naranja" : nil
    case 48..<65: return high > 0.65 ? "amarillo" : nil
    case 80..<160: return "verde"
    case 195..<267: return "azul"
    case 270..<300: return "morado"
    case 315..<340: return high > 0.65 ? "rosa" : nil
    default: return nil
    }
  }
}
#endif
