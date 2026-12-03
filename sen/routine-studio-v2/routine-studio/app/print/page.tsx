"use client";
import {useEffect,useState} from "react";
import {createRoutineFromTemplate} from "../../lib/data";
import {decodeRoutine} from "../../lib/share";
import {loadState} from "../../lib/storage";
import PrintableSchedule from "../../components/PrintableSchedule";
export default function Page(){const [routine,setRoutine]=useState(()=>createRoutineFromTemplate("morning"));useEffect(()=>{const s=loadState();if(s){setRoutine(s.routine);const theme=s.theme??"default";document.body.dataset.theme=theme;document.documentElement.dataset.theme=theme;}const incoming=decodeRoutine(location.hash);if(incoming)setRoutine(incoming);return()=>{delete document.body.dataset.theme;delete document.documentElement.dataset.theme;}},[]);return <main><PrintableSchedule routine={routine}/></main>;}
