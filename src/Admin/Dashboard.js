import React from 'react';

import TrendingTags from './Analytics/TrendingTags';


const Dashboard = () => {
  
const trendingTags= [
  { name: "#Revolution", views: 22000, shares: 1200, comments: 300 },
  { name: "#Crypto Market Crash", views: 3000, shares: 900, comments: 450 },
  { name: "#Electric Cars Future", views: 2200, shares: 500, comments: 150},
  { name: "#Space Exploration", views: 1500, shares: 350, comments: 120},
  { name: "#Tech Layoffs", views: 1200, shares: 300, comments: 80},
   { name: "#React", views: 12000, shares: 800, comments: 300 },
  { name: "#Next.js", views: 9500, shares: 600, comments: 250 },
  { name: "#Vue.js", views: 7000, shares: 500, comments: 150 },
  { name: "#Angular", views: 8500, shares: 700, comments: 200 },
  { name: "#Tailwind CSS", views: 10000, shares: 900, comments: 280 },
  { name: "#Svelte", views: 30, shares: 40, comments: 500 },
];

  return (
    <div className="container-fluid">
      <div className="row">
        <div className="col-xl-12 col-lg-12">
        <TrendingTags trendingTags={trendingTags} />
        </div>
        
       
      </div>
    </div>
  );
};

export default Dashboard;
