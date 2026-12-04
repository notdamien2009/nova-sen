"use client";
import { useState } from "react";
import type { Routine, StepCard, Workspace } from "../lib/types";
import { newId } from "../lib/ids";
import { encodeRoutine } from "../lib/share";
import { CUSTOM_ICON_CHOICES } from "../lib/icons";
import ActivityPicture from "./ActivityPicture";
import Icon from "./Icon";

interface Props {
  sharedReadAloud?: boolean;
  workspace: Workspace;
  routine: Routine;
  onWorkspace: (w: Workspace) => void;
  onEditRoutine: (r: Routine) => void;
  onAdd: (c: StepCard) => void;
}

async function resizePhoto(f: File): Promise<string> {
  if (!f.type.startsWith("image/")) throw Error("not image");
  const bitmap = await createImageBitmap(f);
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 400 / Math.max(bitmap.width, bitmap.height));
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const url = canvas.toDataURL("image/jpeg", 0.72);
  if (url.length > 600000) throw Error("too big");
  return url;
}

export default function MoreTools({
  sharedReadAloud,
  workspace: w,
  routine,
  onWorkspace,
  onEditRoutine,
  onAdd,
}: Props) {
  const [label, setLabel] = useState("");
  const [icon, setIcon] = useState("star");
  const [share, setShare] = useState("");
  const [copied, setCopied] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [storyTitle, setStoryTitle] = useState("");
  const [storyText, setStoryText] = useState("");
  const setStep = (i: number, c: StepCard) =>
    onEditRoutine({
      ...routine,
      steps: routine.steps.map((s, j) => (j === i ? c : s)),
    });

  return (
    <details className="panel fold" id="more-tools">
      <summary>
        <span>
          <span className="eyebrow">Make it yours</span>
          <strong className="fold-title">More tools</strong>
        </span>
        <span className="fold-hint">
          Photos · own cards · sharing · child options
        </span>
      </summary>
      <div className="fold-body">
        <details className="sub-fold">
          <summary>Change wording or use your own photos</summary>
          <p className="muted small">
            Photos are shrunk and kept on this device only. They are not
            included in share links.
          </p>
          {photoError && (
            <p role="status" className="warn">
              {photoError}
            </p>
          )}
          <div className="personalise-list">
            {routine.steps.map((card, i) => (
              <div key={card.id} className="personalise-row">
                <ActivityPicture card={card} size={44} />
                <input
                  key={card.label}
                  aria-label={`Wording for ${card.label}`}
                  defaultValue={card.label}
                  maxLength={40}
                  onBlur={(e) => {
                    const l = e.target.value.trim();
                    if (l && l !== card.label)
                      setStep(i, { ...card, label: l });
                    else e.target.value = card.label;
                  }}
                />
                <label className="btn btn-soft btn-sm file-btn">
                  {card.photoDataUrl ? "Change photo" : "Add photo"}
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      try {
                        setStep(i, {
                          ...card,
                          photoDataUrl: await resizePhoto(f),
                        });
                        setPhotoError("");
                      } catch {
                        setPhotoError(
                          "That photo could not be added. Try a smaller picture.",
                        );
                      }
                    }}
                  />
                </label>
                {card.photoDataUrl && (
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() =>
                      setStep(i, { ...card, photoDataUrl: undefined })
                    }
                  >
                    Use picture
                  </button>
                )}
              </div>
            ))}
            {!routine.steps.length && (
              <p className="muted small">Add some steps first.</p>
            )}
          </div>
        </details>

        <details className="sub-fold">
          <summary>Make your own card</summary>
          <form
            className="custom-card-form"
            onSubmit={(e) => {
              e.preventDefault();
              const l = label.trim();
              if (!l) return;
              const c: StepCard = {
                id: `my-${newId()}`,
                label: l,
                icon,
                minutes: 5,
                category: "mine",
              };
              onWorkspace({ ...w, custom: [...w.custom, c] });
              onAdd(c);
              setLabel("");
            }}
          >
            <label className="field">
              <span>What is the step called?</span>
              <input
                value={label}
                maxLength={40}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g. Swimming bag"
              />
            </label>
            <fieldset className="icon-choices">
              <legend>Pick a picture</legend>
              {CUSTOM_ICON_CHOICES.map((k) => (
                <button
                  type="button"
                  key={k}
                  aria-pressed={icon === k}
                  aria-label={k}
                  onClick={() => setIcon(k)}
                >
                  <Icon name={k} category="mine" size={40} />
                </button>
              ))}
            </fieldset>
            <button className="btn btn-primary" disabled={!label.trim()}>
              Create and add
            </button>
          </form>
          <p className="muted small">
            Your cards appear under “My cards” in the library. Add a photo to
            them afterwards if you like.
          </p>
        </details>

        <details className="sub-fold">
          <summary>Child mode options</summary>
          {sharedReadAloud !== undefined ? <p className="muted small">Read aloud is {sharedReadAloud ? "on" : "off"} in <a href="/settings">shared settings</a>.</p> : <label className="check">
            <input
              type="checkbox"
              checked={!!w.readAloud}
              onChange={(e) =>
                onWorkspace({ ...w, readAloud: e.target.checked })
              }
            />{" "}
            Show a “Read aloud” button (uses your device’s voice)
          </label>}
          <label className="check">
            <input
              type="checkbox"
              checked={!!w.large}
              onChange={(e) => onWorkspace({ ...w, large: e.target.checked })}
            />{" "}
            Larger words
          </label>
          <label className="field">
            <span>Show activity steps as</span>
            <select
              value={w.pictureOnly ? "pictures" : w.wordsOnly ? "words" : "both"}
              onChange={(e) => {
                const choice = e.target.value;
                onWorkspace({
                  ...w,
                  pictureOnly: choice === "pictures",
                  wordsOnly: choice === "words",
                });
              }}
            >
              <option value="both">Pictures and words</option>
              <option value="pictures">Pictures only</option>
              <option value="words">Words only</option>
            </select>
          </label>
          {routine.steps.length >= 2 && (
            <div className="tool-grid">
              {[0, 1].map((i) => (
                <label key={i} className="field">
                  <span>
                    First / Then — {i === 0 ? "first card" : "then card"}
                  </span>
                  <select
                    value={
                      w.pair?.[i] &&
                      routine.steps.some((s) => s.id === w.pair?.[i])
                        ? w.pair[i]
                        : routine.steps[i]?.id
                    }
                    onChange={(e) => {
                      const pair: [string, string] = [
                        w.pair?.[0] || routine.steps[0].id,
                        w.pair?.[1] || routine.steps[1].id,
                      ];
                      pair[i] = e.target.value;
                      onWorkspace({ ...w, pair });
                    }}
                  >
                    {routine.steps.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          )}
        </details>

        <details className="sub-fold">
          <summary>Share this routine</summary>
          <p className="muted small">
            Makes a link that holds the routine itself — nothing is uploaded.
            Send it to a partner, grandparent or school. Photos are not
            included.
          </p>
          <button
            className="btn btn-soft"
            onClick={async () => {
              const url = `${location.origin}/studio${encodeRoutine(routine)}`;
              if (url.length > 1800) {
                setShare(
                  "This routine is too long for a link. Print it instead.",
                );
                return;
              }
              setShare(url);
              try {
                await navigator.clipboard.writeText(url);
                setCopied(true);
                setTimeout(() => setCopied(false), 2500);
              } catch {
                setCopied(false);
              }
            }}
          >
            {copied ? "Link copied ✓" : "Copy share link"}
          </button>
          {share && (
            <textarea
              className="share-box"
              readOnly
              value={share}
              onFocus={(e) => e.target.select()}
            />
          )}
          {share.includes("localhost") && (
            <p className="muted small">
              Links made on localhost only open on this computer.
            </p>
          )}
        </details>

        <details className="sub-fold">
          <summary>Social stories and All About Me</summary>
          <p className="muted small">
            Write a short supportive story or notes about what helps. Kept on
            this device only.
          </p>
          <label className="field">
            <span>Story title</span>
            <input
              value={storyTitle}
              maxLength={80}
              onChange={(e) => setStoryTitle(e.target.value)}
              placeholder="e.g. Going to the dentist"
            />
          </label>
          <label className="field">
            <span>Story</span>
            <textarea
              value={storyText}
              onChange={(e) => setStoryText(e.target.value)}
              rows={4}
            />
          </label>
          <button
            className="btn btn-soft"
            disabled={!storyTitle.trim() || !storyText.trim()}
            onClick={() => {
              onWorkspace({
                ...w,
                stories: [
                  ...(w.stories || []),
                  { title: storyTitle.trim(), text: storyText.trim() },
                ],
              });
              setStoryTitle("");
              setStoryText("");
            }}
          >
            Save story
          </button>
          {w.stories?.map((s, i) => (
            <article key={i} className="story">
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() =>
                  onWorkspace({
                    ...w,
                    stories: w.stories?.filter((_, j) => j !== i),
                  })
                }
              >
                Remove story
              </button>
            </article>
          ))}
          <label className="field">
            <span>All About Me — likes, worries and what helps</span>
            <textarea
              value={w.about || ""}
              rows={4}
              onChange={(e) => onWorkspace({ ...w, about: e.target.value })}
            />
          </label>
        </details>
      </div>
    </details>
  );
}
