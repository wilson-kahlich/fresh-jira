"use client";

import React, { useEffect, useState } from "react";
import ProjectList from "./project-list/page";
import FullView from "./full-view/page";

export default function Home() {

  return (
    <div>
      <main>
        {/* <ProjectList></ProjectList> */}
        <FullView></FullView>
      </main>
    </div>
  );
}
