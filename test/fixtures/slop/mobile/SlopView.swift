import SwiftUI

struct SlopScreen: View {
    var body: some View {
        VStack {
            Text("Welcome back! 🚀")
                .font(.system(size: 18))
            Button(action: {}) {
                Text("Submit")
            }
        }
        .ignoresSafeArea()
        .navigationBarBackButtonHidden(true)
    }
}
