import { describe, expect, it } from "vitest";
import { parseProfileAccess } from "../lib/profile-access";

describe("shared display preferences", () => {
  it("takes only the selected learner’s display flags", () => {
    const raw = JSON.stringify({version:2,active:"two",profiles:[
      {id:"one",theme:"dark",audio:false},
      {id:"two",name:"Not copied",theme:"contrast",font:140,spacing:true,motion:false,audio:true},
    ]});
    expect(parseProfileAccess(raw)).toEqual({theme:"high-contrast",font:140,spacing:true,motion:false,audio:true});
  });
  it("follows the site theme even when only the theme is set", () => {
    expect(parseProfileAccess(JSON.stringify({version:2,active:"a",profiles:[{id:"a",theme:"cream",font:100}]}))).toEqual({theme:"low-sensory",font:100,spacing:false,motion:false,audio:false});
    expect(parseProfileAccess(JSON.stringify({version:2,active:"a",profiles:[{id:"a",theme:"dark"}]}))).toEqual({theme:"dark",font:100,spacing:false,motion:false,audio:false});
    expect(parseProfileAccess(JSON.stringify({version:2,active:"a",profiles:[{id:"a",theme:"white"}]}))).toEqual({theme:"default",font:100,spacing:false,motion:false,audio:false});
    expect(parseProfileAccess(JSON.stringify({version:2,active:"a",profiles:[{id:"a"}]}))).toBeNull();
    expect(parseProfileAccess(JSON.stringify({version:2,active:"a",profiles:[{id:"a",theme:"cream",font:100,accessVersion:1}]}))).toEqual({theme:"low-sensory",font:100,spacing:false,motion:false,audio:false});
    expect(parseProfileAccess("broken")).toBeNull();
  });
});
