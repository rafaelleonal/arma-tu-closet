import ExpoModulesCore
import UIKit

// Only the theme picker requests this overlay. The snapshot never leaves the
// foreground window, accepts no touches and is released when the reveal ends.
public final class ThemeInkModule: Module {
  private weak var overlay: UIView?

  public func definition() -> ModuleDefinition {
    Name("ThemeInk")
    AsyncFunction("setChristmasIcon") { (enabled: Bool, promise: Promise) in
      let app = UIApplication.shared
      let desired = enabled ? "Nochebuena" : nil
      guard app.alternateIconName != desired else {
        promise.resolve(true)
        return
      }
      guard app.supportsAlternateIcons, app.applicationState == .active else {
        promise.resolve(false)
        return
      }
      app.setAlternateIconName(desired) { error in
        promise.resolve(error == nil)
      }
    }.runOnQueue(.main)
    AsyncFunction("prepare") { (color: String, milliseconds: Double) in
      self.reveal(color, duration: milliseconds / 1000)
    }.runOnQueue(.main)
    AsyncFunction("stop") {
      self.overlay?.removeFromSuperview()
    }.runOnQueue(.main)
  }

  private func reveal(_ hex: String, duration: Double) {
    overlay?.removeFromSuperview()
    guard !UIAccessibility.isReduceMotionEnabled,
          let window = UIApplication.shared.connectedScenes.compactMap({ $0 as? UIWindowScene })
            .first(where: { $0.activationState == .foregroundActive })?.keyWindow,
          let old = window.snapshotView(afterScreenUpdates: false),
          let rgb = Int(hex.dropFirst(), radix: 16) else { return }
    let color = UIColor(red: CGFloat((rgb >> 16) & 255)/255, green: CGFloat((rgb >> 8) & 255)/255,
                        blue: CGFloat(rgb & 255)/255, alpha: 1)
    let bounds = window.bounds
    let cover = UIView(frame: bounds)
    cover.isUserInteractionEnabled = false
    cover.accessibilityElementsHidden = true
    cover.clipsToBounds = true
    old.frame = cover.bounds
    cover.addSubview(old)
    window.addSubview(cover)
    overlay = cover

    let cut = CAShapeLayer()
    cut.frame = cover.bounds
    cut.fillRule = .evenOdd
    cover.layer.mask = cut
    let start = CACurrentMediaTime() + 0.04
    let steps = 52
    for (index, lead) in [0.0, 26.0, 15.0, 5.0].enumerated() {
      let layer = index == 0 ? cut : CAShapeLayer()
      if index > 0 {
        layer.frame = cover.bounds
        layer.fillColor = color.withAlphaComponent([0, 0.08, 0.14, 0.24][index]).cgColor
        cover.layer.addSublayer(layer)
      }
      let frames = (0...steps).map { frame in
        wave(bounds, Double(frame)/Double(steps), lead: lead, inverse: index == 0)
      }
      let animation = CAKeyframeAnimation(keyPath: "path")
      animation.values = frames
      animation.duration = duration
      animation.beginTime = start
      animation.fillMode = .backwards
      layer.path = frames.last
      layer.add(animation, forKey: "wash")
    }
    DispatchQueue.main.asyncAfter(deadline: .now() + duration + 0.06) { [weak cover] in
      cover?.removeFromSuperview()
    }
  }

  private func wave(_ box: CGRect, _ t: Double, lead: Double, inverse: Bool) -> CGPath {
    let path = CGMutablePath()
    if inverse { path.addRect(box) }
    let radius = (hypot(box.width, box.height) + 60) * (1 - pow(1-t, 1.55)) - 28 + lead
    let amplitude = 18 * sin(Double.pi * pow(t, 0.82))
    path.move(to: CGPoint(x: box.width, y: 0))
    for k in 0...96 {
      let a = Double(k) * Double.pi / 192
      let swell = 0.8 * sin(8*a + 3*t) + 0.39 * cos(15*a - 7*t)
      let ripple = 0.23 * sin(27*a + 9*t) + 0.08 * cos(44*a - 8*t)
      let r = max(0, radius + amplitude * (swell + ripple))
      path.addLine(to: CGPoint(x: box.width - cos(a)*r, y: sin(a)*r))
    }
    path.closeSubpath()
    return path
  }
}
