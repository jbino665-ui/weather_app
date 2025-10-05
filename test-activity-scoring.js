/**
 * Test script for Activity Scoring System
 * Tests the tiered scoring logic with various weather conditions
 */

const {
  calculateActivityScore,
  calculateAllActivityScores,
  getTopActivities,
  getActivitiesToAvoid,
  ACTIVITY_RULES
} = require('./server/services/activityScoring');

console.log('🧪 ===== ACTIVITY SCORING SYSTEM TEST =====\n');

// Test Case 1: Perfect Beach Day
console.log('📋 TEST 1: Perfect Beach Day');
console.log('Weather: 28°C, No rain, Light wind (10mph)');
const beachWeather = {
  temperature: 28,
  precipitation: 0,
  windSpeed: 4.5, // ~10 mph
  cloudCover: 10
};
const beachScore = calculateActivityScore(beachWeather, 'BEACH');
console.log(`Result: ${beachScore.emoji} ${beachScore.activity} - ${beachScore.rating} (${beachScore.stars})`);
console.log(`Reasons:`, beachScore.reasons);
console.log(`Expected: EXCELLENT ✅\n`);

// Test Case 2: Too Cold for Beach
console.log('📋 TEST 2: Too Cold for Beach (Fail Condition)');
console.log('Weather: 18°C, No rain, Light wind');
const coldBeachWeather = {
  temperature: 18,
  precipitation: 0,
  windSpeed: 4.5,
  cloudCover: 10
};
const coldBeachScore = calculateActivityScore(coldBeachWeather, 'BEACH');
console.log(`Result: ${coldBeachScore.emoji} ${coldBeachScore.activity} - ${coldBeachScore.rating} (${coldBeachScore.stars})`);
console.log(`Reasons:`, coldBeachScore.reasons);
console.log(`Expected: POOR ❌\n`);

// Test Case 3: Perfect Hiking Day
console.log('📋 TEST 3: Perfect Hiking Day');
console.log('Weather: 20°C, No rain, Calm wind');
const hikingWeather = {
  temperature: 20,
  precipitation: 0,
  windSpeed: 3, // ~7 mph
  cloudCover: 20
};
const hikingScore = calculateActivityScore(hikingWeather, 'HIKING');
console.log(`Result: ${hikingScore.emoji} ${hikingScore.activity} - ${hikingScore.rating} (${hikingScore.stars})`);
console.log(`Reasons:`, hikingScore.reasons);
console.log(`Expected: EXCELLENT ✅\n`);

// Test Case 4: Too Hot for Hiking (Fail Condition)
console.log('📋 TEST 4: Too Hot for Hiking (Fail Condition)');
console.log('Weather: 32°C, No rain, Light wind');
const hotHikingWeather = {
  temperature: 32,
  precipitation: 0,
  windSpeed: 3,
  cloudCover: 10
};
const hotHikingScore = calculateActivityScore(hotHikingWeather, 'HIKING');
console.log(`Result: ${hotHikingScore.emoji} ${hotHikingScore.activity} - ${hotHikingScore.rating} (${hotHikingScore.stars})`);
console.log(`Reasons:`, hotHikingScore.reasons);
console.log(`Expected: POOR ❌\n`);

// Test Case 5: Good (but not perfect) Cycling Day
console.log('📋 TEST 5: Good Cycling Day (slightly warm)');
console.log('Weather: 27°C, No rain, Moderate wind (18mph)');
const cyclingWeather = {
  temperature: 27, // Slightly above ideal max (25°C)
  precipitation: 0,
  windSpeed: 8, // ~18 mph (within ideal range)
  cloudCover: 30
};
const cyclingScore = calculateActivityScore(cyclingWeather, 'CYCLING');
console.log(`Result: ${cyclingScore.emoji} ${cyclingScore.activity} - ${cyclingScore.rating} (${cyclingScore.stars})`);
console.log(`Reasons:`, cyclingScore.reasons);
console.log(`Expected: GOOD (temp outside ideal, but not fail) ⚠️\n`);

// Test Case 6: Stargazing - Cloudy (Fail Condition)
console.log('📋 TEST 6: Stargazing - Too Cloudy (Fail Condition)');
console.log('Weather: 15°C, No rain, 60% cloud cover');
const cloudyStargazing = {
  temperature: 15,
  precipitation: 0,
  windSpeed: 2,
  cloudCover: 60
};
const stargazingScore = calculateActivityScore(cloudyStargazing, 'STARGAZING');
console.log(`Result: ${stargazingScore.emoji} ${stargazingScore.activity} - ${stargazingScore.rating} (${stargazingScore.stars})`);
console.log(`Reasons:`, stargazingScore.reasons);
console.log(`Expected: POOR ❌\n`);

// Test Case 7: Perfect Stargazing Night
console.log('📋 TEST 7: Perfect Stargazing Night');
console.log('Weather: 15°C, No rain, Clear skies (5% clouds)');
const clearStargazing = {
  temperature: 15,
  precipitation: 0,
  windSpeed: 2,
  cloudCover: 5
};
const clearStargazingScore = calculateActivityScore(clearStargazing, 'STARGAZING');
console.log(`Result: ${clearStargazingScore.emoji} ${clearStargazingScore.activity} - ${clearStargazingScore.rating} (${clearStargazingScore.stars})`);
console.log(`Reasons:`, clearStargazingScore.reasons);
console.log(`Expected: EXCELLENT ✅\n`);

// Test Case 8: Heavy Rain - Photography (Fail Condition)
console.log('📋 TEST 8: Heavy Rain - Photography (Fail Condition)');
console.log('Weather: 18°C, Heavy rain (6mm), Light wind');
const rainyPhotography = {
  temperature: 18,
  precipitation: 6,
  windSpeed: 3,
  cloudCover: 90
};
const photographyScore = calculateActivityScore(rainyPhotography, 'PHOTOGRAPHY');
console.log(`Result: ${photographyScore.emoji} ${photographyScore.activity} - ${photographyScore.rating} (${photographyScore.stars})`);
console.log(`Reasons:`, photographyScore.reasons);
console.log(`Expected: POOR ❌\n`);

// Test Case 9: All Activities for a Mixed Day
console.log('📋 TEST 9: All Activities for Mixed Weather Day');
console.log('Weather: 22°C, Light rain (1mm), Moderate wind (12mph)');
const mixedWeather = {
  temperature: 22,
  precipitation: 1,
  windSpeed: 5.4, // ~12 mph
  cloudCover: 50
};
const allScores = calculateAllActivityScores(mixedWeather);
console.log('\nAll Activity Scores:');
Object.values(allScores).forEach(score => {
  console.log(`  ${score.emoji} ${score.activity.padEnd(30)} - ${score.rating.padEnd(10)} ${score.stars}`);
});

const topActivities = getTopActivities(mixedWeather, 5);
console.log('\n🏆 Top 5 Recommended Activities:');
topActivities.forEach((activity, index) => {
  console.log(`  ${index + 1}. ${activity.emoji} ${activity.activity} - ${activity.rating}`);
});

const avoidActivities = getActivitiesToAvoid(mixedWeather, 3);
console.log('\n⚠️ Activities to Avoid:');
if (avoidActivities.length > 0) {
  avoidActivities.forEach((activity, index) => {
    console.log(`  ${index + 1}. ${activity.emoji} ${activity.activity} - ${activity.reasons[0]}`);
  });
} else {
  console.log('  None - All activities are suitable!');
}

// Test Case 10: Extreme Cold Day
console.log('\n📋 TEST 10: Extreme Cold Day');
console.log('Weather: -5°C, No rain, Light wind');
const coldWeather = {
  temperature: -5,
  precipitation: 0,
  windSpeed: 3,
  cloudCover: 20
};
const coldAllScores = calculateAllActivityScores(coldWeather);
const coldTopActivities = getTopActivities(coldWeather, 3);
const coldAvoidActivities = getActivitiesToAvoid(coldWeather, 5);

console.log('\n🏆 Top Activities in Cold Weather:');
coldTopActivities.forEach((activity, index) => {
  console.log(`  ${index + 1}. ${activity.emoji} ${activity.activity} - ${activity.rating}`);
});

console.log('\n⚠️ Activities to Avoid in Cold Weather:');
coldAvoidActivities.forEach((activity, index) => {
  console.log(`  ${index + 1}. ${activity.emoji} ${activity.activity} - ${activity.reasons[0]}`);
});

// Test Case 11: Hot Summer Day
console.log('\n📋 TEST 11: Hot Summer Day');
console.log('Weather: 35°C, No rain, Light wind');
const hotWeather = {
  temperature: 35,
  precipitation: 0,
  windSpeed: 4,
  cloudCover: 10
};
const hotTopActivities = getTopActivities(hotWeather, 3);
const hotAvoidActivities = getActivitiesToAvoid(hotWeather, 5);

console.log('\n🏆 Top Activities in Hot Weather:');
hotTopActivities.forEach((activity, index) => {
  console.log(`  ${index + 1}. ${activity.emoji} ${activity.activity} - ${activity.rating}`);
});

console.log('\n⚠️ Activities to Avoid in Hot Weather:');
hotAvoidActivities.forEach((activity, index) => {
  console.log(`  ${index + 1}. ${activity.emoji} ${activity.activity} - ${activity.reasons[0]}`);
});

console.log('\n✅ ===== TEST COMPLETE =====');
console.log('\n📊 Summary of Activity Rules:');
console.log(`Total Activities: ${Object.keys(ACTIVITY_RULES).length}`);
Object.values(ACTIVITY_RULES).forEach(activity => {
  console.log(`  ${activity.emoji} ${activity.name} - ${activity.description}`);
});