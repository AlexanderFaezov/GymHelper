import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:pulseup/core/storage/local_storage.dart';
import 'package:pulseup/core/theme/app_theme.dart';
import 'features/auth/bloc/auth_bloc.dart';
import 'features/auth/data/auth_repository.dart';
import 'features/auth/presentation/login_screen.dart';
import 'features/navigation/main_navigation_screen.dart';
import 'features/onboarding/presentation/onboarding_screen.dart';
import 'package:pulseup/shared/widgets/animated_mesh_gradient.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Dark glass edge-to-edge status bar & navigation bar
  await SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge);
  SystemChrome.setSystemUIOverlayStyle(const SystemUiOverlayStyle(
    statusBarColor: Colors.transparent,
    statusBarIconBrightness: Brightness.light,
    statusBarBrightness: Brightness.dark,
    systemNavigationBarColor: Colors.transparent,
    systemNavigationBarIconBrightness: Brightness.light,
  ));

  runApp(const PulseUpApp());
}

class PulseUpApp extends StatelessWidget {
  const PulseUpApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MultiRepositoryProvider(
      providers: [
        RepositoryProvider(create: (_) => AuthRepository()),
      ],
      child: MultiBlocProvider(
        providers: [
          BlocProvider(
            create: (context) => AuthBloc(
              authRepository: context.read<AuthRepository>(),
            )..add(AuthCheckRequested()),
          ),
        ],
        child: MaterialApp(
          title: 'PulseUp',
          debugShowCheckedModeBanner: false,
          theme: AppTheme.darkLiquidGlassTheme,
          home: const RootScreen(),
        ),
      ),
    );
  }
}

class RootScreen extends StatefulWidget {
  const RootScreen({super.key});

  @override
  State<RootScreen> createState() => _RootScreenState();
}

class _RootScreenState extends State<RootScreen> {
  bool _isOnboardingDone = false;
  bool _isCheckingOnboarding = true;

  @override
  void initState() {
    super.initState();
    _checkOnboarding();
  }

  Future<void> _checkOnboarding() async {
    final done = await LocalStorage.isOnboardingCompleted();
    setState(() {
      _isOnboardingDone = done;
      _isCheckingOnboarding = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    if (_isCheckingOnboarding) {
      return const Scaffold(
        body: Center(child: CircularProgressIndicator()),
      );
    }

    return BlocBuilder<AuthBloc, AuthState>(
      builder: (context, state) {
        Widget screen;

        if (state is AuthAuthenticated) {
          if (!_isOnboardingDone) {
            screen = OnboardingScreen(
              onCompleted: () {
                setState(() {
                  _isOnboardingDone = true;
                });
              },
            );
          } else {
            screen = const MainNavigationScreen();
          }
        } else if (state is AuthUnauthenticated || state is AuthFailure) {
          screen = const LoginScreen();
        } else {
          screen = const Scaffold(
            body: Center(child: CircularProgressIndicator()),
          );
        }

        // Wrap in deep sapphire mesh gradient background
        return Stack(
          children: [
            Positioned.fill(
              child: AnimatedMeshGradient(),
            ),
            screen,
          ],
        );
      },
    );
  }
}
