import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:pulseup/core/theme/app_colors.dart';
import 'package:pulseup/core/theme/glass_colors.dart';
import 'package:pulseup/shared/widgets/glass_button.dart';
import 'package:pulseup/shared/widgets/glass_card.dart';
import 'package:pulseup/shared/widgets/glass_text_field.dart';
import '../bloc/auth_bloc.dart';

class RegisterScreen extends StatefulWidget {
  const RegisterScreen({super.key});

  @override
  State<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends State<RegisterScreen> {
  final _formKey = GlobalKey<FormState>();
  final _usernameController = TextEditingController();
  final _displayNameController = TextEditingController();
  final _passwordController = TextEditingController();
  final _inviteCodeController = TextEditingController();
  bool _obscurePassword = true;

  @override
  void dispose() {
    _usernameController.dispose();
    _displayNameController.dispose();
    _passwordController.dispose();
    _inviteCodeController.dispose();
    super.dispose();
  }

  void _onRegister() {
    if (_formKey.currentState?.validate() ?? false) {
      context.read<AuthBloc>().add(
            AuthRegisterSubmitted(
              username: _usernameController.text.trim(),
              displayName: _displayNameController.text.trim(),
              password: _passwordController.text,
              inviteCode: _inviteCodeController.text.trim().toUpperCase(),
            ),
          );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Регистрация'),
      ),
      body: BlocListener<AuthBloc, AuthState>(
        listener: (context, state) {
          if (state is AuthFailure) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(
                content: Text(state.message),
                backgroundColor: AppColors.danger,
                behavior: SnackBarBehavior.floating,
              ),
            );
          } else if (state is AuthAuthenticated) {
            Navigator.of(context).pop();
          }
        },
        child: SafeArea(
          child: SingleChildScrollView(
            padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
            child: Form(
              key: _formKey,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Создайте аккаунт',
                    style: TextStyle(
                      fontSize: 24,
                      fontWeight: FontWeight.w700,
                      color: AppColors.textPrimary,
                      letterSpacing: -0.3,
                    ),
                  ),
                  const SizedBox(height: 6),
                  const Text(
                    'Приложение работает в закрытом режиме по приглашениям',
                    style: TextStyle(
                      fontSize: 13,
                      color: AppColors.textSecondary,
                    ),
                  ),
                  const SizedBox(height: 24),

                  GlassCard(
                    padding: const EdgeInsets.all(22),
                    backgroundColor: GlassColors.glassBackgroundElevated,
                    child: Column(
                      children: [
                        GlassTextField(
                          controller: _inviteCodeController,
                          label: 'Инвайт-код',
                          hint: 'Например: PULSEUP-2026',
                          prefixIcon: Icons.vpn_key_outlined,
                          validator: (value) {
                            if (value == null || value.trim().isEmpty) {
                              return 'Введите инвайт-код от друга или тренера';
                            }
                            return null;
                          },
                        ),
                        const SizedBox(height: 18),

                        GlassTextField(
                          controller: _usernameController,
                          label: 'Имя пользователя (логин)',
                          hint: 'Придумайте логин',
                          prefixIcon: Icons.alternate_email_rounded,
                          validator: (value) {
                            if (value == null || value.trim().length < 3) {
                              return 'Минимум 3 символа';
                            }
                            return null;
                          },
                        ),
                        const SizedBox(height: 18),

                        GlassTextField(
                          controller: _displayNameController,
                          label: 'Ваше имя',
                          hint: 'Как к вам обращаться',
                          prefixIcon: Icons.person_outline_rounded,
                          validator: (value) {
                            if (value == null || value.trim().isEmpty) {
                              return 'Введите ваше имя';
                            }
                            return null;
                          },
                        ),
                        const SizedBox(height: 18),

                        GlassTextField(
                          controller: _passwordController,
                          label: 'Пароль',
                          hint: 'Минимум 6 символов',
                          obscureText: _obscurePassword,
                          prefixIcon: Icons.lock_outline_rounded,
                          suffixIcon: IconButton(
                            icon: Icon(
                              _obscurePassword ? Icons.visibility_off_outlined : Icons.visibility_outlined,
                              color: AppColors.textSecondary,
                              size: 20,
                            ),
                            onPressed: () {
                              setState(() {
                                _obscurePassword = !_obscurePassword;
                              });
                            },
                          ),
                          validator: (value) {
                            if (value == null || value.length < 6) {
                              return 'Пароль должен быть от 6 символов';
                            }
                            return null;
                          },
                        ),
                        const SizedBox(height: 28),

                        BlocBuilder<AuthBloc, AuthState>(
                          builder: (context, state) {
                            return GlassButton(
                              text: 'Зарегистрироваться',
                              isLoading: state is AuthLoading,
                              onPressed: _onRegister,
                            );
                          },
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
