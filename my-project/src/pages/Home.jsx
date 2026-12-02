import React from "react";
import Main from "../components/Main";
import Server from "../components/Server";
import Sidebanner from "../components/Sidebanner";

const Home = () => {
  return (
    <div>
      <Sidebanner />
      <Main />
      <Server />
    </div>
  );
};

export default Home;
