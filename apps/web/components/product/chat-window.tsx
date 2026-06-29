"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Bot, Send, User } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";
import { trpc } from "~/trpc/client";
import { Button } from "~/components/ui/button";
import { Textarea } from "~/components/ui/textarea";
type Message = { id: string; question: string; answer: string | null; resolved: boolean };
export function ChatWindow({
  featureRequestId,
  messages,
}: {
  featureRequestId: string;
  messages: Message[];
}) {
  const utils = trpc.useUtils();
  const answer = trpc.clarification.answerQuestion.useMutation({
    onSuccess: () => utils.featureRequest.get.invalidate({ id: featureRequestId }),
    onError: (e) => toast.error(e.message),
  });
  return (
    <div className="space-y-5">
      {messages.map((message, index) => (
        <motion.div
          key={message.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.06 }}
          className="space-y-3"
        >
          <Bubble icon={<Bot />} label="ShipFlow PM">
            <ReactMarkdown>{message.question}</ReactMarkdown>
          </Bubble>
          {message.answer ? (
            <Bubble icon={<User />} label="You" user>
              <ReactMarkdown>{message.answer}</ReactMarkdown>
            </Bubble>
          ) : (
            <Reply
              disabled={answer.isPending}
              onSend={(value) => answer.mutate({ id: message.id, answer: value })}
            />
          )}
        </motion.div>
      ))}
    </div>
  );
}
function Bubble({
  icon,
  label,
  user,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  user?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={`flex gap-3 ${user ? "ml-10" : "mr-10"}`}>
      <div
        className={`grid size-8 shrink-0 place-items-center rounded-full [&>svg]:size-4 ${user ? "bg-indigo-600 text-white" : "bg-muted"}`}
      >
        {icon}
      </div>
      <div
        className={`min-w-0 rounded-2xl px-4 py-3 text-sm ${user ? "bg-indigo-50 dark:bg-indigo-950" : "bg-muted/70"}`}
      >
        <p className="mb-1 text-xs font-medium text-muted-foreground">{label}</p>
        <div className="prose prose-sm dark:prose-invert">{children}</div>
      </div>
    </div>
  );
}
function Reply({ onSend, disabled }: { onSend: (value: string) => void; disabled: boolean }) {
  const [value, setValue] = useState("");
  return (
    <div className="ml-11 flex gap-2">
      <Textarea
        rows={2}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Type your answer…"
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && value.trim()) {
            onSend(value);
            setValue("");
          }
        }}
      />
      <Button
        size="icon"
        disabled={!value.trim() || disabled}
        onClick={() => {
          onSend(value);
          setValue("");
        }}
      >
        <Send />
      </Button>
    </div>
  );
}
