"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { useSounds } from "@/client/sound/useSounds";

import { createRoom } from "@/client/online/roomApi";

import { Button } from "@/components/ui";

export default function CreateRoomButton() {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const play = useSounds();

  const handleCreate = async () => {
    play("confirm");
    setCreating(true);
    setMessage(null);
    try {
      const code = await createRoom();
      router.push(`/play/online/${code}`);
    } catch {
      setMessage("Could not reach the game server. Try again.");
      setCreating(false);
    }
  };

  return (
    <div className="flex shrink-0 flex-col gap-2 max-sm:mt-auto sm:col-start-2 sm:row-start-2">
      <Button
        size="lg"
        className="w-full"
        onClick={handleCreate}
        disabled={creating}
      >
        {creating ? "CREATING..." : "CREATE ROOM"}
      </Button>
      <p role="alert" className="h-5 text-center text-sm">
        {message}
      </p>
    </div>
  );
}
