import { CAvatar } from "@coreui/react";
import React, { useEffect, useState } from "react";
import avatar8 from '../asset/team.png'
import { Link } from "react-router-dom";

const Header = ({ toggleSidebar }) => {


  return (
    <div className="abc-header">
      <button className="abc-toggle-btn" onClick={toggleSidebar}>☰</button>


    </div>
  );
};

export default Header;