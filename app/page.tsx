"use client";

import { useEffect, useRef, useState } from "react";
import Webcam from "react-webcam";
import {
  HandLandmarker,
  FilesetResolver,
  NormalizedLandmark,
} from "@mediapipe/tasks-vision";
import Scene from "@/src/components/Scene";

function countFingers(hand: NormalizedLandmark[]): number {
  let count = 0;

  // Índice
  if (hand[8].y < hand[6].y) count++;

  // Medio
  if (hand[12].y < hand[10].y) count++;

  // Anular
  if (hand[16].y < hand[14].y) count++;

  // Meñique
  if (hand[20].y < hand[18].y) count++;

  // Pulgar (eje X, no Y)
  if (hand[4].x < hand[2].x) count++;

  return count;
}

export default function Home() {
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);

  const [handLandmarker, setHandLandmarker] = useState<HandLandmarker | null>(
    null,
  );
  const [fingerDetected, setFingerDetected] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm",
        );

        const landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
          },
          runningMode: "VIDEO",
          numHands: 2,
        });

        setHandLandmarker(landmarker);
      } catch (err) {
        console.error("Error initializing hand landmarker:", err);
      } finally {
        setIsLoading(false);
      }
    };

    init();
  }, []);

  useEffect(() => {
    if (!handLandmarker) return;

    let rafId: number;

    const detect = () => {
      const video = webcamRef.current?.video;
      const canvas = canvasRef.current;

      if (!video || !canvas || video.readyState < 2) {
        rafId = requestAnimationFrame(detect);
        return;
      }

      const width = video.videoWidth;
      const height = video.videoHeight;

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      if (!ctxRef.current) {
        ctxRef.current = canvas.getContext("2d");
      }

      const ctx = ctxRef.current!;
      ctx.clearRect(0, 0, width, height);

      const results = handLandmarker.detectForVideo(video, performance.now());

      results.landmarks?.forEach((hand) => {
        const fingers = countFingers(hand);
        setFingerDetected(fingers);
        console.log("Número detectado:", fingers);
        hand.forEach((point) => {
          ctx.beginPath();
          ctx.arc(point.x * width, point.y * height, 5, 0, Math.PI * 2);
          ctx.fillStyle = "red";
          ctx.fill();
        });
      });

      rafId = requestAnimationFrame(detect);
    };

    rafId = requestAnimationFrame(detect);
    return () => cancelAnimationFrame(rafId);
  }, [handLandmarker]);

  return (
    <div className="flex gap-2">
      <div className="p-8 w-1/2">
        {isLoading && <p>Loading...</p>}

        <div className="relative w-[640px]">
          <Webcam ref={webcamRef} className="w-full" />
          <canvas
            ref={canvasRef}
            className="absolute top-0 left-0 w-full h-full pointer-events-none"
          />
        </div>
      </div>
      <div className="w-1/2 p-8 ">
        <Scene number={fingerDetected} />
      </div>
    </div>
  );
}
