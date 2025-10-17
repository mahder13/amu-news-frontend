import React, { useState, useEffect } from "react";


const COLORS = ["#2af598","#6a11cb", "#2575fc",  "#fbc531", "#ff7675"];
const TrendingTags = ({ trendingTags }) => {
  const [trendingTopics, setTrendingTopics] = useState([]);

  useEffect(() => {
    if (Array.isArray(trendingTags)) {
      const calculateTrendingScore = (topics) => {
        return topics
          .map(topic => {
            const { views, shares, comments } = topic;
            const trendingScore = (views * 2) + (shares * 3) + (comments * 1.5);
            return { ...topic, trendingScore };
          })
          .sort((a, b) => b.trendingScore - a.trendingScore)
          .slice(0, 5);
      };

      setTrendingTopics(calculateTrendingScore(trendingTags));
    } else {
      console.error("Trending Tags is not an array or is undefined.");
    }
  }, [trendingTags]);

  return (
    <div className="trending-container p-4 rounded-4 shadow-sm">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="m-0 fw-bold text-gradient">Top Trending Tags</h4>
        <div className="badge bg-primary bg-opacity-10 text-primary px-3 py-2">
          <i className="bi bi-fire me-2"></i>Trending Score
        </div>
      </div>
      
      {trendingTopics.length > 0 ? (
        <>
         

          <div className="tags-details">
            {trendingTopics.map((topic, index) => (
              <div key={index} className="d-flex align-items-center mb-3">
                <div 
                  className="color-indicator me-3 rounded" 
                  style={{
                    backgroundColor: COLORS[index % COLORS.length],
                    width: "16px",
                    height: "16px"
                  }}
                ></div>
                <div className="flex-grow-1">
                  <div className="d-flex justify-content-between">
                    <span className="fw-semibold">{topic.name}</span>
                    <span className="text-muted">{topic.trendingScore.toLocaleString()}</span>
                  </div>
                  <div className="progress mt-1" style={{ height: "4px" }}>
                    <div 
                      className="progress-bar" 
                      role="progressbar" 
                      style={{
                        width: `${(topic.trendingScore / trendingTopics[0].trendingScore) * 100}%`,
                        backgroundColor: COLORS[index % COLORS.length],
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="no-data-placeholder text-center py-5">
          <i className="bi bi-graph-up text-muted" style={{ fontSize: "3rem" }}></i>
          <p className="mt-3 text-muted">No trending Tags available</p>
        </div>
      )}

     
    </div>
  );
};

export default TrendingTags;