import React from "react";

const StatsCard = ({
  title,
  stats,
  icon: Icon,
  onClick,
  gradientFrom = "from-blue-500",
  gradientTo = "to-blue-600",
}) => {
  return (
    <button
      onClick={onClick}
      className={`p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-left bg-gradient-to-br ${gradientFrom} ${gradientTo} text-white`}
    >
      <div className="flex items-center justify-between mb-4">
        {Icon && <Icon size={32} />}
        <span className="text-3xl font-bold">{stats.total}</span>
      </div>
      <h3 className="text-lg font-semibold mb-1">{title}</h3>
      <div className="flex justify-between text-blue-100 text-sm">
        <span>Own: {stats.owned}</span>
        <span>Hire: {stats.hired}</span>
      </div>
    </button>
  );
};

export default StatsCard;
