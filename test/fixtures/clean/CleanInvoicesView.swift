import SwiftUI

struct CleanInvoicesView: View {
    let invoices: [String]
    var body: some View {
        NavigationStack {
            List(invoices, id: \.self) { item in
                Text(item)
                    .font(.body)
            }
            .navigationTitle("Invoices")
        }
        .background(Color(.systemBackground).ignoresSafeArea())
    }
}
