import 'package:flutter/material.dart';

class CheckoutAfterScreen extends StatelessWidget {
  const CheckoutAfterScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: true,
      child: Scaffold(
        appBar: AppBar(title: const Text('Checkout')),
        body: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text('Order summary', style: Theme.of(context).textTheme.titleMedium),
              const SizedBox(height: 16),
              FilledButton(
                onPressed: () {},
                child: const Text('Confirm payment'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
