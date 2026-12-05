import 'package:flutter/material.dart';

class CheckoutBeforeScreen extends StatelessWidget {
  const CheckoutBeforeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return WillPopScope(
      onWillPop: () async => false,
      child: MediaQuery(
        data: MediaQuery.of(context).copyWith(textScaler: TextScaler.noScaling),
        child: Scaffold(
          appBar: AppBar(title: const Text('Checkout')),
          body: const Padding(
            padding: EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text('Order summary'),
                SizedBox(height: 16),
                ElevatedButton(onPressed: null, child: Text('Pay now')),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
