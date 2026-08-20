class ApiEndpoints {
  // Для Android эмулятора используется 10.0.2.2, для iOS - localhost, для физического устройства - IP ПК в Wi-Fi сети (192.168.0.103)
  static const String baseUrl = 'http://192.168.0.103:3000';
  
  // Auth
  static const String login = '/api/auth/login';
  static const String register = '/api/auth/register';
  static const String refresh = '/api/auth/refresh';
  static const String inviteCode = '/api/auth/invite-code';
  
  // Users
  static const String userProfile = '/api/users/me';
  static const String userOnboarding = '/api/users/me/onboarding';
  static const String userStats = '/api/users/me/stats';
  
  // Exercises
  static const String exercises = '/api/exercises';
  static const String muscles = '/api/exercises/muscles';
  
  // Workouts
  static const String workouts = '/api/workouts';
  static const String activeWorkout = '/api/workouts/active';
  static const String workoutHistory = '/api/workouts/history';
  
  // Programs
  static const String programs = '/api/programs';
  static const String activeProgram = '/api/programs/active';
  static const String calendar = '/api/programs/calendar';
  
  // Analytics
  static const String analyticsSummary = '/api/analytics/summary';
  static const String analyticsWeight = '/api/analytics/body-weight';
  static const String analyticsVolume = '/api/analytics/volume';
  static const String analyticsFrequency = '/api/analytics/frequency';
  static const String analyticsMuscleDistribution = '/api/analytics/muscle-distribution';
  static const String analyticsPRs = '/api/analytics/personal-records';
}
