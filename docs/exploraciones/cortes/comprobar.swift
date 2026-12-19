// Experimento de escritorio, exclusivamente con las dos láminas sintéticas.
import Foundation
import ImageIO
import Vision

for name in ["M", "F"] {
    let url = URL(fileURLWithPath: name + ".jpg")
    guard let src = CGImageSourceCreateWithURL(url as CFURL, nil),
          let sheet = CGImageSourceCreateImageAtIndex(src, 0, nil) else { fatalError("Lámina ausente") }
    let w = sheet.width / 4, h = sheet.height / 3
    for i in 0..<12 {
        let id = String(format: "%@%02d", name, i + 1)
        let rect = CGRect(x: (i % 4) * w, y: (i / 4) * h, width: w, height: h)
        guard let tile = sheet.cropping(to: rect) else { fatalError("Celda inválida") }
        let request = VNDetectFaceLandmarksRequest()
        do {
            try VNImageRequestHandler(cgImage: tile, orientation: .up).perform([request])
        } catch { print(id, "error", error.localizedDescription); continue }
        let faces = request.results ?? []
        guard faces.count == 1, let face = faces.first, let lm = face.landmarks else {
            print(id, "caras", faces.count, "sin puntos"); continue
        }
        let size = CGSize(width:w,height:h)
        let parts = [lm.leftEye,lm.rightEye,lm.leftEyebrow,lm.rightEyebrow,lm.faceContour]
        let counts = parts.map { $0?.pointCount ?? 0 }
        print(id, "rev", request.revision, "puntos", counts, "giro", face.yaw?.doubleValue.description ?? "n/d")
        if id == "M06" || id == "F05" || id == "M01" || id == "F03" {
            for part in parts {
                print(part?.pointsInImage(imageSize:size).map {
                    [Int($0.x.rounded()),h - Int($0.y.rounded())]
                } ?? [])
            }
        }
    }
}
