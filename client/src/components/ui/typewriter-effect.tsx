"use client";

import { cn } from "@/lib/utils";
import { motion, stagger, useAnimate, useInView } from "motion/react";
import { useEffect } from "react";

export const TypewriterEffect = ({
  words,
  className,
  cursorClassName,
  triggerKey,
  active = true,
}: {
  words: {
    text: string;
    className?: string;
  }[];
  className?: string;
  cursorClassName?: string;
  triggerKey?: number | string;
  active?: boolean;
}) => {
  // split text inside of words into array of characters
  const wordsArray = words.map((word) => {
    return {
      ...word,
      text: word.text.split(""),
    };
  });

  const [scope, animate] = useAnimate();

  useEffect(() => {
    if (!active) {
      animate(
        "span",
        {
          display: "none",
          opacity: 0,
          width: "0px",
        },
        { duration: 0 }
      );
      return;
    }

    // Reset all characters first so re-trigger starts cleanly
    animate(
      "span",
      {
        display: "none",
        opacity: 0,
        width: "0px",
      },
      { duration: 0 }
    );

    const timer = setTimeout(() => {
      animate(
        "span",
        {
          display: "inline-block",
          opacity: 1,
          width: "fit-content",
        },
        {
          duration: 0.22,
          delay: stagger(0.06),
          ease: "easeInOut",
        }
      );
    }, 120);

    return () => clearTimeout(timer);
  }, [triggerKey, active]);

  const renderWords = () => {
    return (
      <motion.div ref={scope} className="inline">
        {wordsArray.map((word, idx) => {
          return (
            <div key={`word-${idx}`} className="inline-block">
              {word.text.map((char, index) => (
                <motion.span
                  initial={{}}
                  key={`char-${index}`}
                  className={cn(
                    `text-[#f4f1eb] opacity-0 hidden`,
                    word.className
                  )}
                >
                  {char}
                </motion.span>
              ))}
              &nbsp;
            </div>
          );
        })}
      </motion.div>
    );
  };
  return (
    <div className="relative w-full max-w-full">
      {/* Invisible Ghost Text: Reserves 100% of the final height, width, and line wrapping upfront so page content never shifts down */}
      <div
        className={cn(
          "invisible pointer-events-none select-none opacity-0 text-base sm:text-xl md:text-3xl lg:text-5xl font-bold text-center w-full",
          className
        )}
        aria-hidden="true"
      >
        {words.map((word, idx) => (
          <div key={`ghost-word-${idx}`} className="inline-block">
            <span className={cn(word.className)}>{word.text}</span>
            &nbsp;
          </div>
        ))}
        <span
          className={cn(
            "inline-block rounded-sm w-[4px] h-4 md:h-6 lg:h-8",
            cursorClassName
          )}
        />
      </div>

      {/* Animated Typing Layer: Positioned over the reserved space */}
      <div className="absolute inset-0">
        <div
          className={cn(
            "text-base sm:text-xl md:text-3xl lg:text-5xl font-bold text-center w-full",
            className
          )}
        >
          {renderWords()}
          <motion.span
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            transition={{
              duration: 0.8,
              repeat: Infinity,
              repeatType: "reverse",
            }}
            className={cn(
              "inline-block rounded-sm w-[4px] h-4 md:h-6 lg:h-8 bg-[#c86142]",
              cursorClassName
            )}
          ></motion.span>
        </div>
      </div>
    </div>
  );
};

export const TypewriterEffectSmooth = ({
  words,
  className,
  cursorClassName,
}: {
  words: {
    text: string;
    className?: string;
  }[];
  className?: string;
  cursorClassName?: string;
}) => {
  // split text inside of words into array of characters
  const wordsArray = words.map((word) => {
    return {
      ...word,
      text: word.text.split(""),
    };
  });
  const renderWords = () => {
    return (
      <div>
        {wordsArray.map((word, idx) => {
          return (
            <div key={`word-${idx}`} className="inline-block">
              {word.text.map((char, index) => (
                <span
                  key={`char-${index}`}
                  className={cn(`text-[#f4f1eb]`, word.className)}
                >
                  {char}
                </span>
              ))}
              &nbsp;
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className={cn("flex space-x-1 my-6", className)}>
      <motion.div
        className="overflow-hidden pb-2"
        initial={{
          width: "0%",
        }}
        whileInView={{
          width: "fit-content",
        }}
        transition={{
          duration: 2,
          ease: "linear",
          delay: 1,
        }}
      >
        <div
          className="text-xs sm:text-base md:text-xl lg:text:3xl xl:text-5xl font-bold"
          style={{
            whiteSpace: "nowrap",
          }}
        >
          {renderWords()}{" "}
        </div>{" "}
      </motion.div>
      <motion.span
        initial={{
          opacity: 0,
        }}
        animate={{
          opacity: 1,
        }}
        transition={{
          duration: 0.8,

          repeat: Infinity,
          repeatType: "reverse",
        }}
        className={cn(
          "block rounded-sm w-[4px]  h-4 sm:h-6 xl:h-12 bg-[#c86142]",
          cursorClassName
        )}
      ></motion.span>
    </div>
  );
};
