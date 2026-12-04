import SwiftUI

@main
struct RepKitApp: App {
    var body: some Scene {
        WindowGroup {
            WebScreen()
                .ignoresSafeArea()
                .preferredColorScheme(.dark)
        }
    }
}
