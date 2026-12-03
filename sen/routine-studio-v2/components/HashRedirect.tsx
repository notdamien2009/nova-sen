"use client";
import { useEffect } from "react";

/** Older share links pointed at “/#r=…”. Send them to the studio. */
export default function HashRedirect() {
  useEffect(() => {
    if (location.hash.startsWith("#r="))
      location.replace("/studio" + location.hash);
  }, []);
  return null;
}
