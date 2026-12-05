import SwiftUI

struct ProfileSettingsAfterView: View {
    @State private var displayName = "Ada Lovelace"
    @State private var email = "ada@example.com"
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        Form {
            Section("Account") {
                TextField("Display name", text: $displayName)
                    .font(.body)
                TextField("Email", text: $email)
                    .font(.body)
                    .textInputAutocapitalization(.never)
                    .keyboardType(.emailAddress)
            }

            Section {
                Button("Save") {
                    dismiss()
                }
                .font(.headline)
            }
        }
        .navigationTitle("Account")
    }
}
