import React from "react";

function AchievementsPreview({ achievements, themeColor }) {
  if (!achievements || achievements.length === 0) {
    return null;
  }

  return (
    <div className="my-6">
      <h2
        className="text-center font-bold text-sm mb-2"
        style={{ color: themeColor }}
      >
        Achievements
      </h2>
      <hr style={{ borderColor: themeColor }} />
      <div className="mt-3">
        {achievements.map((achievement, index) => (
          <div key={index} className="mb-3">
            <h3 className="text-sm font-semibold" style={{ color: themeColor }}>
              {achievement.title}
            </h3>
            {achievement.description && (
              <p className="text-xs text-gray-700 mt-1">
                {achievement.description}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default AchievementsPreview;
