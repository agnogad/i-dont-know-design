// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "SwiftUIProfileExample",
    platforms: [.iOS(.v17)],
    products: [.library(name: "SwiftUIProfileExample", targets: ["SwiftUIProfileExample"])],
    targets: [.target(name: "SwiftUIProfileExample", path: ".")]
)
