import React, { useState } from "react";
import { ArrowRight, ChevronRight } from "lucide-react";
import { methods } from "./courses";

export function Assessment({ n, event, current, getRows, save }) {
  const [answers, set] = useState([]);
  const [experience, notation, method, check, focus] = answers;
  const standard = event === "Standard";
  const available = methods(n, event);
  const independent = experience === 2 || experience === 3;
  const known = available[method];
  const suggested =
    standard && independent && known === "Beginner Method"
      ? available[1]
      : independent && known
        ? known
        : independent
          ? current
          : available[0];
  const options = [...new Set([suggested, current, ...available])];
  const [choice, choose] = useState();
  const path = choice || suggested;
  const rows = getRows(path);
  const questions = [
    [
      "How far can you solve a " + n + "×" + n + "?",
      event === "Standard"
        ? "Include anything you learned from videos or friends."
        : "Think about your experience with " +
          event.toLowerCase() +
          " solves.",
      [
        "I’m starting from scratch",
        "I can follow a tutorial or solve part of it",
        "I can solve it on my own",
        "I solve consistently and want to get faster",
      ],
    ],
    [
      "Can you read and perform moves?",
      "Think about seeing R, U′ and F2 in a sequence.",
      [
        "I’m new to move notation",
        "I recognize the letters but need a demonstration",
        "I can do the turns without help",
      ],
    ],
    [
      "Which method can you use from memory?",
      "Choose the method you know best.",
      [...available, "Another method or I don’t know its name", "None yet"],
    ],
    [
      "What does R′ mean?",
      "Imagine looking straight at the right face.",
      [
        "Turn it clockwise",
        "Turn it counterclockwise",
        "Turn it twice",
        "I’m not sure",
      ],
    ],
    [
      "Where would you like to start?",
      "Pick the first step you need help with in " + path + ".",
      rows.map((r) => r.title),
    ],
  ];
  const stage = answers.length;
  const review = stage === 4;
  const finished = stage === 5;
  const primer = notation !== 2 || check !== 1;
  const speed = primer ? 0.5 : experience === 3 ? 1.5 : 1;
  const start = experience === 0 ? 0 : focus;
  const [title, hint, choices] = questions[stage] || [];
  return (
    <div className="assessment">
      <div className="assessmentMeter" aria-hidden="true">
        {questions.map((_, i) => (
          <i key={i} className={i <= stage ? "filled" : ""} />
        ))}
      </div>
      {finished ? (
        <>
          <h3>{path}</h3>
          <p>
            {check === 1 ? "Correct. " : ""}R′ means a counterclockwise quarter
            turn as you look at the right face.
          </p>
          <div className="placement">
            {primer && (
              <>
                <b>Move notation warm-up</b>
                <p>Practice the turns in 3D at half speed before the lesson.</p>
              </>
            )}
            <b>{rows[start].title}</b>
            <p>{rows[start].description}</p>
          </div>
          <p>
            {experience === 3
              ? "Time three solves after practice and compare where you pause."
              : independent
                ? "Try this step from memory before checking the guide."
                : "Repeat the step with your cube until you can do it without the guide."}{" "}
            Earlier steps stay available for review.
          </p>
          <button
            className="primary full"
            onClick={() => save({ path, start, speed, primer, answers })}
          >
            {primer ? "Practice notation" : "Begin lesson"} <ArrowRight />
          </button>
        </>
      ) : (
        <>
          <small>
            Question {stage + 1} of {questions.length}
          </small>
          <h3>{title}</h3>
          {review && (
            <>
              <p>
                {independent && known === "Beginner Method" && standard
                  ? "You can already solve the cube. Try " +
                    suggested +
                    " to learn a faster method."
                  : independent && known
                    ? "Build on your experience with " + known + "."
                    : "Start with " +
                      suggested +
                      " or choose a different method."}
              </p>
              <label>
                Method
                <select
                  value={path}
                  onChange={(e) => choose(e.target.value)}
                  className="text"
                >
                  {options.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
            </>
          )}
          <p>
            {review && experience === 0
              ? "We’ll begin with the first lesson."
              : hint}
          </p>
          {(review && experience === 0 ? choices.slice(0, 1) : choices).map(
            (label, i) => (
              <button
                className="answer"
                key={stage + "-" + i}
                onClick={() => set([...answers, i])}
              >
                {label}
                <ChevronRight size={18} />
              </button>
            ),
          )}
        </>
      )}
      {stage > 0 && (
        <button
          className="btn"
          onClick={() => {
            if (stage <= 4) choose(undefined);
            set(answers.slice(0, -1));
          }}
        >
          Back
        </button>
      )}
    </div>
  );
}
