import SwiftUI

struct ProfileSettingsBeforeView: View {
    @State private var displayName = "Ada Lovelace"
    @State private var email = "ada@example.com"

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Account")
                .font(.system(size: 20, weight: .bold))
            TextField("Display name", text: $displayName)
                .font(.system(size: 15))
            TextField("Email", text: $email)
                .font(.system(size: 15))
            Button("Save") {}
        }
        .padding()
        .ignoresSafeArea()
        .navigationBarBackButtonHidden(true)
    }
}
