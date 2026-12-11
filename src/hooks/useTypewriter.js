import { useEffect, useState } from "react";

/**
 * Cycles through a list of strings with a smooth typewriter effect:
 * types each phrase out, pauses, deletes it, then advances to the next.
 * Uses setTimeout callbacks exclusively for state updates to keep renders clean.
 */
export default function useTypewriter(
  words,
  { typeSpeed = 55, deleteSpeed = 30, pause = 1600 } = {}
) {
  const [wordIndex, setWordIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  const safeWords = words?.length ? words : [""];
  const current = safeWords[wordIndex % safeWords.length];

  useEffect(() => {
    let timeoutId;

    if (!isDeleting && charCount < current.length) {
      timeoutId = setTimeout(() => {
        setCharCount((c) => c + 1);
      }, typeSpeed);
    } else if (!isDeleting && charCount === current.length) {
      timeoutId = setTimeout(() => {
        setIsDeleting(true);
      }, pause);
    } else if (isDeleting && charCount > 0) {
      timeoutId = setTimeout(() => {
        setCharCount((c) => c - 1);
      }, deleteSpeed);
    } else if (isDeleting && charCount === 0) {
      timeoutId = setTimeout(() => {
        setIsDeleting(false);
        setWordIndex((i) => (i + 1) % safeWords.length);
      }, 180);
    }

    return () => clearTimeout(timeoutId);
  }, [charCount, isDeleting, current, safeWords.length, typeSpeed, deleteSpeed, pause]);

  return current.slice(0, charCount);
}
