import 'package:flutter/material.dart';

class SlopApp extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      theme: ThemeData(colorSchemeSeed: Colors.deepPurple),
      home: WillPopScope(
        onWillPop: () async => false,
        child: Scaffold(
          drawer: Drawer(),
          body: ListView(children: items.map((i) => Text(i)).toList()),
        ),
      ),
    );
  }
}
