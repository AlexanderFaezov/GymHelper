import 'package:flutter/material.dart';
import 'package:pulseup/core/api/api_client.dart';
import 'package:pulseup/core/api/api_endpoints.dart';
import 'package:pulseup/core/storage/local_storage.dart';
import 'package:pulseup/core/theme/app_colors.dart';
import 'package:pulseup/core/theme/glass_colors.dart';
import 'package:pulseup/shared/widgets/glass_button.dart';
import 'package:pulseup/shared/widgets/glass_card.dart';

class OnboardingScreen extends StatefulWidget {
  final VoidCallback onCompleted;

  const OnboardingScreen({super.key, required this.onCompleted});

  @override
  State<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends State<OnboardingScreen> {
  int _currentStep = 1;
  bool _isLoading = false;

  // Selected values
  String _selectedGoal = 'MUSCLE_GAIN';
  String _selectedLevel = 'INTERMEDIATE';
  String _selectedLocation = 'Тренажёрный зал';

  final List<Map<String, dynamic>> _goals = [
    {
      'id': 'MUSCLE_GAIN',
      'title': 'Набор массы',
      'subtitle': 'Увеличение мышечных объёмов и силы',
      'icon': Icons.fitness_center_rounded,
    },
    {
      'id': 'WEIGHT_LOSS',
      'title': 'Похудение и рельеф',
      'subtitle': 'Снижение процента жира, сушка',
      'icon': Icons.local_fire_department_rounded,
    },
    {
      'id': 'STRENGTH',
      'title': 'Развитие силы',
      'subtitle': 'Максимизация 1RM в базовых движениях',
      'icon': Icons.bolt_rounded,
    },
    {
      'id': 'GENERAL_FITNESS',
      'title': 'Поддержание формы',
      'subtitle': 'Здоровье, тонус и бодрость каждый день',
      'icon': Icons.favorite_rounded,
    },
  ];

  final List<Map<String, dynamic>> _levels = [
    {
      'id': 'BEGINNER',
      'title': 'Новичок',
      'subtitle': 'Меньше 6 месяцев регулярных тренировок',
    },
    {
      'id': 'INTERMEDIATE',
      'title': 'Средний уровень',
      'subtitle': 'От 6 месяцев до 2 лет опыта в зале',
    },
    {
      'id': 'ADVANCED',
      'title': 'Опытный атлет',
      'subtitle': 'Более 2 лет регулярного тренинга',
    },
  ];

  final List<Map<String, dynamic>> _locations = [
    {
      'id': 'Тренажёрный зал',
      'title': 'Тренажёрный зал',
      'subtitle': 'Штанги, гантели, тренажёры, блоки',
      'icon': Icons.domain_rounded,
    },
    {
      'id': 'Домашние тренировки',
      'title': 'Дома / Свой вес',
      'subtitle': 'Турник, брусья, гантели, коврик',
      'icon': Icons.home_rounded,
    },
  ];

  Future<void> _onNext() async {
    if (_currentStep < 3) {
      setState(() {
        _currentStep++;
      });
    } else {
      setState(() {
        _isLoading = true;
      });

      try {
        await ApiClient().dio.post(
          ApiEndpoints.userOnboarding,
          data: {
            'fitnessGoal': _selectedGoal,
            'fitnessLevel': _selectedLevel,
            'trainingLocation': _selectedLocation,
          },
        );

        await LocalStorage.setOnboardingCompleted(true);
        widget.onCompleted();
      } catch (e) {
        await LocalStorage.setOnboardingCompleted(true);
        widget.onCompleted();
      } finally {
        if (mounted) {
          setState(() {
            _isLoading = false;
          });
        }
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Progress Bar — glass style
              Row(
                children: [
                  if (_currentStep > 1)
                    IconButton(
                      icon: const Icon(Icons.arrow_back_ios_new_rounded, size: 18, color: AppColors.textPrimary),
                      onPressed: () {
                        setState(() {
                          _currentStep--;
                        });
                      },
                    ),
                  Expanded(
                    child: ClipRRect(
                      borderRadius: BorderRadius.circular(8),
                      child: LinearProgressIndicator(
                        value: _currentStep / 3,
                        backgroundColor: GlassColors.glassBackground,
                        valueColor: AlwaysStoppedAnimation<Color>(AppColors.primary),
                        minHeight: 6,
                      ),
                    ),
                  ),
                  const SizedBox(width: 14),
                  Text(
                    '$_currentStep/3',
                    style: const TextStyle(
                      color: AppColors.primary,
                      fontWeight: FontWeight.w700,
                      fontSize: 14,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 28),

              // Step content
              if (_currentStep == 1) ...[
                const Text(
                  'Какова ваша\nглавная цель?',
                  style: TextStyle(
                    fontSize: 26,
                    fontWeight: FontWeight.w700,
                    color: AppColors.textPrimary,
                    letterSpacing: -0.3,
                    height: 1.2,
                  ),
                ),
                const SizedBox(height: 6),
                const Text(
                  'AI-тренер настроит программу под ваш приоритет',
                  style: TextStyle(color: AppColors.textSecondary, fontSize: 14),
                ),
                const SizedBox(height: 24),
                Expanded(
                  child: ListView.separated(
                    itemCount: _goals.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 12),
                    itemBuilder: (context, index) {
                      final item = _goals[index];
                      final isSelected = _selectedGoal == item['id'];
                      return _buildSelectionCard(
                        title: item['title'],
                        subtitle: item['subtitle'],
                        icon: item['icon'],
                        isSelected: isSelected,
                        onTap: () {
                          setState(() {
                            _selectedGoal = item['id'];
                          });
                        },
                      );
                    },
                  ),
                ),
              ] else if (_currentStep == 2) ...[
                const Text(
                  'Ваш уровень\nподготовки',
                  style: TextStyle(
                    fontSize: 26,
                    fontWeight: FontWeight.w700,
                    color: AppColors.textPrimary,
                    letterSpacing: -0.3,
                    height: 1.2,
                  ),
                ),
                const SizedBox(height: 6),
                const Text(
                  'Поможет рассчитать объём и интенсивность',
                  style: TextStyle(color: AppColors.textSecondary, fontSize: 14),
                ),
                const SizedBox(height: 24),
                Expanded(
                  child: ListView.separated(
                    itemCount: _levels.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 12),
                    itemBuilder: (context, index) {
                      final item = _levels[index];
                      final isSelected = _selectedLevel == item['id'];
                      return _buildSelectionCard(
                        title: item['title'],
                        subtitle: item['subtitle'],
                        isSelected: isSelected,
                        onTap: () {
                          setState(() {
                            _selectedLevel = item['id'];
                          });
                        },
                      );
                    },
                  ),
                ),
              ] else ...[
                const Text(
                  'Где вы\nтренируетесь?',
                  style: TextStyle(
                    fontSize: 26,
                    fontWeight: FontWeight.w700,
                    color: AppColors.textPrimary,
                    letterSpacing: -0.3,
                    height: 1.2,
                  ),
                ),
                const SizedBox(height: 6),
                const Text(
                  'Подберём подходящие упражнения из каталога',
                  style: TextStyle(color: AppColors.textSecondary, fontSize: 14),
                ),
                const SizedBox(height: 24),
                Expanded(
                  child: ListView.separated(
                    itemCount: _locations.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 12),
                    itemBuilder: (context, index) {
                      final item = _locations[index];
                      final isSelected = _selectedLocation == item['id'];
                      return _buildSelectionCard(
                        title: item['title'],
                        subtitle: item['subtitle'],
                        icon: item['icon'],
                        isSelected: isSelected,
                        onTap: () {
                          setState(() {
                            _selectedLocation = item['id'];
                          });
                        },
                      );
                    },
                  ),
                ),
              ],

              // Next / Finish Button
              GlassButton(
                text: _currentStep == 3 ? 'Начать тренировки' : 'Далее',
                isLoading: _isLoading,
                onPressed: _onNext,
              ),
              const SizedBox(height: 12),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildSelectionCard({
    required String title,
    required String subtitle,
    IconData? icon,
    required bool isSelected,
    required VoidCallback onTap,
  }) {
    return GlassCard(
      onTap: onTap,
      backgroundColor: isSelected
          ? GlassColors.glassBackgroundElevated
          : GlassColors.glassBackground,
      borderColor: isSelected
          ? AppColors.primary.withOpacity(0.5)
          : GlassColors.glassBorderSubtle,
      borderWidth: isSelected ? 2 : 1,
      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 16),
      child: Row(
        children: [
          if (icon != null) ...[
            Container(
              width: 44,
              height: 44,
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(14),
                color: isSelected
                    ? AppColors.primary.withOpacity(0.15)
                    : GlassColors.glassBackground,
              ),
              child: Icon(
                icon,
                color: isSelected ? AppColors.primary : AppColors.textSecondary,
                size: 22,
              ),
            ),
            const SizedBox(width: 16),
          ],
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: TextStyle(
                    color: isSelected ? AppColors.primary : AppColors.textPrimary,
                    fontWeight: FontWeight.w600,
                    fontSize: 16,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  subtitle,
                  style: const TextStyle(
                    color: AppColors.textSecondary,
                    fontSize: 13,
                  ),
                ),
              ],
            ),
          ),
          Icon(
            isSelected ? Icons.check_circle_rounded : Icons.circle_outlined,
            color: isSelected ? AppColors.primary : AppColors.textTertiary,
            size: 24,
          ),
        ],
      ),
    );
  }
}
