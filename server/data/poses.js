/**
 * Reference Pose Database
 * 
 * Each pose defines the ideal joint angles and acceptable tolerance.
 * MediaPipe landmark indices used:
 *   11=L.Shoulder, 12=R.Shoulder, 13=L.Elbow, 14=R.Elbow,
 *   15=L.Wrist, 16=R.Wrist, 23=L.Hip, 24=R.Hip,
 *   25=L.Knee, 26=R.Knee, 27=L.Ankle, 28=R.Ankle
 */

const poses = [
  {
    id: 'tadasana',
    name: 'Tadasana',
    englishName: 'Mountain Pose',
    description: 'Stand tall with feet together, arms at sides. The foundation of all standing poses.',
    difficulty: 'beginner',
    category: 'standing',
    duration: 30,  // recommended hold in seconds
    benefits: [
      'Improves posture',
      'Strengthens thighs and ankles',
      'Increases awareness'
    ],
    instructions: [
      'Stand with feet together, big toes touching',
      'Distribute weight evenly across both feet',
      'Engage thighs and lift kneecaps',
      'Lengthen spine, roll shoulders back',
      'Arms at sides, palms facing forward'
    ],
    angles: {
      leftKnee:     { landmarks: [23, 25, 27], min: 170, max: 180 },
      rightKnee:    { landmarks: [24, 26, 28], min: 170, max: 180 },
      leftHip:      { landmarks: [11, 23, 25], min: 170, max: 180 },
      rightHip:     { landmarks: [12, 24, 26], min: 170, max: 180 },
      leftShoulder: { landmarks: [13, 11, 23], min: 0,   max: 20  },
      rightShoulder:{ landmarks: [14, 12, 24], min: 0,   max: 20  }
    },
    tolerance: 15,
    points: 10
  },
  {
    id: 'vrksasana',
    name: 'Vrksasana',
    englishName: 'Tree Pose',
    description: 'A balancing pose where one foot rests on the inner thigh of the standing leg.',
    difficulty: 'beginner',
    category: 'balance',
    duration: 30,
    benefits: [
      'Improves balance and stability',
      'Strengthens legs and core',
      'Opens hips'
    ],
    instructions: [
      'Stand in Mountain Pose',
      'Shift weight onto left foot',
      'Place right foot on inner left thigh',
      'Bring hands to prayer position or overhead',
      'Fix gaze on a steady point'
    ],
    angles: {
      leftKnee:     { landmarks: [23, 25, 27], min: 170, max: 180 },
      rightKnee:    { landmarks: [24, 26, 28], min: 30,  max: 90  },
      leftHip:      { landmarks: [11, 23, 25], min: 160, max: 180 },
      rightHip:     { landmarks: [12, 24, 26], min: 100, max: 150 },
      leftShoulder: { landmarks: [13, 11, 23], min: 160, max: 180 },
      rightShoulder:{ landmarks: [14, 12, 24], min: 160, max: 180 }
    },
    tolerance: 15,
    points: 15
  },
  {
    id: 'virabhadrasana2',
    name: 'Virabhadrasana II',
    englishName: 'Warrior II',
    description: 'A powerful standing pose with legs wide apart, front knee bent, and arms extended.',
    difficulty: 'intermediate',
    category: 'standing',
    duration: 30,
    benefits: [
      'Strengthens legs and arms',
      'Opens hips and chest',
      'Builds stamina and concentration'
    ],
    instructions: [
      'Step feet 3-4 feet apart',
      'Turn right foot out 90 degrees',
      'Bend right knee over right ankle',
      'Extend arms parallel to the floor',
      'Gaze over right fingertips'
    ],
    angles: {
      leftKnee:      { landmarks: [23, 25, 27], min: 165, max: 180 },
      rightKnee:     { landmarks: [24, 26, 28], min: 80,  max: 110 },
      leftElbow:     { landmarks: [11, 13, 15], min: 160, max: 180 },
      rightElbow:    { landmarks: [12, 14, 16], min: 160, max: 180 },
      leftShoulder:  { landmarks: [13, 11, 23], min: 80,  max: 110 },
      rightShoulder: { landmarks: [14, 12, 24], min: 80,  max: 110 }
    },
    tolerance: 15,
    points: 20
  },
  {
    id: 'trikonasana',
    name: 'Trikonasana',
    englishName: 'Triangle Pose',
    description: 'A standing pose where the body forms a triangle shape with a deep side stretch.',
    difficulty: 'intermediate',
    category: 'standing',
    duration: 30,
    benefits: [
      'Stretches legs, hips, and spine',
      'Strengthens core and legs',
      'Improves digestion'
    ],
    instructions: [
      'Step feet 3-4 feet apart',
      'Turn right foot out 90 degrees',
      'Extend arms parallel to the floor',
      'Reach right hand toward right ankle',
      'Extend left arm toward ceiling'
    ],
    angles: {
      leftKnee:      { landmarks: [23, 25, 27], min: 170, max: 180 },
      rightKnee:     { landmarks: [24, 26, 28], min: 170, max: 180 },
      leftElbow:     { landmarks: [11, 13, 15], min: 160, max: 180 },
      rightElbow:    { landmarks: [12, 14, 16], min: 160, max: 180 },
      rightHip:      { landmarks: [12, 24, 26], min: 150, max: 180 },
      leftShoulder:  { landmarks: [13, 11, 23], min: 160, max: 180 }
    },
    tolerance: 15,
    points: 20
  },
  {
    id: 'utkatasana',
    name: 'Utkatasana',
    englishName: 'Chair Pose',
    description: 'A powerful pose that mimics sitting in an imaginary chair with arms raised.',
    difficulty: 'intermediate',
    category: 'standing',
    duration: 20,
    benefits: [
      'Strengthens thighs, calves, and spine',
      'Tones core muscles',
      'Builds endurance'
    ],
    instructions: [
      'Stand with feet together',
      'Bend knees as if sitting in a chair',
      'Keep knees over ankles',
      'Raise arms overhead',
      'Keep spine long and chest lifted'
    ],
    angles: {
      leftKnee:      { landmarks: [23, 25, 27], min: 100, max: 140 },
      rightKnee:     { landmarks: [24, 26, 28], min: 100, max: 140 },
      leftHip:       { landmarks: [11, 23, 25], min: 100, max: 140 },
      rightHip:      { landmarks: [12, 24, 26], min: 100, max: 140 },
      leftShoulder:  { landmarks: [13, 11, 23], min: 160, max: 180 },
      rightShoulder: { landmarks: [14, 12, 24], min: 160, max: 180 }
    },
    tolerance: 15,
    points: 20
  },
  {
    id: 'bhujangasana',
    name: 'Bhujangasana',
    englishName: 'Cobra Pose',
    description: 'A prone backbend that strengthens the spine and opens the chest.',
    difficulty: 'beginner',
    category: 'floor',
    duration: 20,
    benefits: [
      'Strengthens spine and arms',
      'Opens chest and lungs',
      'Relieves stress and fatigue'
    ],
    instructions: [
      'Lie face down on the mat',
      'Place palms beside shoulders',
      'Press into palms and lift chest',
      'Keep elbows slightly bent',
      'Roll shoulders back, gaze forward'
    ],
    angles: {
      leftElbow:     { landmarks: [11, 13, 15], min: 130, max: 170 },
      rightElbow:    { landmarks: [12, 14, 16], min: 130, max: 170 },
      leftShoulder:  { landmarks: [13, 11, 23], min: 50,  max: 90  },
      rightShoulder: { landmarks: [14, 12, 24], min: 50,  max: 90  },
      leftHip:       { landmarks: [11, 23, 25], min: 150, max: 180 },
      rightHip:      { landmarks: [12, 24, 26], min: 150, max: 180 }
    },
    tolerance: 15,
    points: 15
  }
];

// Badge definitions
const badges = [
  { id: 'first_pose',      name: 'First Step',         icon: '🌱', description: 'Complete your first pose',              condition: 'posesCompleted >= 1' },
  { id: 'streak_3',        name: 'Consistent',          icon: '🔥', description: '3-day practice streak',                 condition: 'streak >= 3' },
  { id: 'streak_7',        name: 'Dedicated',           icon: '⚡', description: '7-day practice streak',                 condition: 'streak >= 7' },
  { id: 'streak_30',       name: 'Yoga Master',         icon: '🏆', description: '30-day practice streak',                condition: 'streak >= 30' },
  { id: 'points_100',      name: 'Century',             icon: '💯', description: 'Earn 100 total points',                 condition: 'totalPoints >= 100' },
  { id: 'points_500',      name: 'High Scorer',         icon: '🌟', description: 'Earn 500 total points',                 condition: 'totalPoints >= 500' },
  { id: 'all_poses',       name: 'Explorer',            icon: '🧭', description: 'Try all 6 poses',                       condition: 'uniquePoses >= 6' },
  { id: 'perfect_pose',    name: 'Perfectionist',       icon: '✨', description: 'Score 95%+ accuracy on any pose',       condition: 'maxAccuracy >= 95' },
  { id: 'five_sessions',   name: 'Regular',             icon: '📅', description: 'Complete 5 practice sessions',          condition: 'sessionsCompleted >= 5' },
  { id: 'ten_sessions',    name: 'Committed',           icon: '💪', description: 'Complete 10 practice sessions',         condition: 'sessionsCompleted >= 10' }
];

module.exports = { poses, badges };
