"use client";

import type {
  EveMessage,
  EveMessageInputRequest,
  EveMessagePart,
} from "eve/react";
import { useEveAgent } from "eve/react";
import { MessageCircleIcon, PlusIcon } from "lucide-react";
import { useCallback, useState } from "react";

import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
  Message,
  MessageContent,
  MessageResponse,
} from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputBody,
  PromptInputButton,
  PromptInputFooter,
  type PromptInputMessage,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
} from "@/components/ai-elements/prompt-input";
import {
  Reasoning,
  ReasoningContent,
  ReasoningTrigger,
} from "@/components/ai-elements/reasoning";
import {
  Tool,
  ToolContent,
  ToolHeader,
  ToolInput,
  ToolOutput,
} from "@/components/ai-elements/tool";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useResumableSession } from "@/lib/use-resumable-session";

function ToolPartView({
  part,
}: {
  part: Extract<EveMessagePart, { type: "dynamic-tool" }>;
}) {
  const name = part.toolMetadata?.eve?.name ?? part.toolName;
  return (
    <Tool>
      <ToolHeader type="dynamic-tool" toolName={name} state={part.state} />
      <ToolContent>
        {"input" in part && part.input !== undefined ? (
          <ToolInput input={part.input} />
        ) : null}
        {part.state === "output-available" ? (
          <ToolOutput output={part.output} errorText={undefined} />
        ) : null}
        {part.state === "output-error" ? (
          <ToolOutput output={undefined} errorText={part.errorText} />
        ) : null}
        {part.state === "output-denied" ? (
          <ToolOutput output={undefined} errorText="This action was denied." />
        ) : null}
      </ToolContent>
    </Tool>
  );
}

function MessageParts({ message }: { message: EveMessage }) {
  return (
    <>
      {message.parts.map((part, index) => {
        const key = `${message.id}-${index}`;
        switch (part.type) {
          case "text":
            return <MessageResponse key={key}>{part.text}</MessageResponse>;
          case "reasoning":
            return (
              <Reasoning key={key} isStreaming={part.state === "streaming"}>
                <ReasoningTrigger />
                <ReasoningContent>{part.text}</ReasoningContent>
              </Reasoning>
            );
          case "dynamic-tool":
            return <ToolPartView key={key} part={part} />;
          default:
            return null;
        }
      })}
    </>
  );
}

/** Find a pending human-in-the-loop request on the latest message, if any. */
function pendingInputRequest(
  messages: readonly EveMessage[],
): EveMessageInputRequest | undefined {
  const parts = messages.at(-1)?.parts ?? [];
  for (const part of parts) {
    if (
      part.type === "dynamic-tool" &&
      part.state === "approval-requested" &&
      part.toolMetadata?.eve?.inputRequest
    ) {
      return part.toolMetadata.eve.inputRequest;
    }
  }
  return undefined;
}

export function Chat() {
  const [initialSession, persistSession] = useResumableSession();
  const [hitlError, setHitlError] = useState<string | null>(null);

  const agent = useEveAgent({
    initialSession,
    onSessionChange: persistSession,
  });

  const { messages } = agent.data;
  const isBusy = agent.status === "submitted" || agent.status === "streaming";
  const request = pendingInputRequest(messages);

  const handleSubmit = useCallback(
    (message: PromptInputMessage) => {
      const text = message.text.trim();
      if (!text || isBusy) {
        return;
      }
      void agent.send({ message: text });
    },
    [agent, isBusy],
  );

  const respondToRequest = useCallback(
    (optionId: string) => {
      if (!request) {
        return;
      }
      setHitlError(null);
      void agent.send({
        inputResponses: [{ requestId: request.requestId, optionId }],
      });
    },
    [agent, request],
  );

  return (
    <div className="flex h-full flex-col">
      <Conversation>
        <ConversationContent className="mx-auto w-full max-w-3xl">
          {messages.length === 0 ? (
            <ConversationEmptyState
              icon={<MessageCircleIcon className="size-8" />}
              title="Chat with the nus agent"
              description="Ask about the weather, or anything else the agent can help with."
            />
          ) : (
            messages.map((message) => (
              <Message from={message.role} key={message.id}>
                <MessageContent>
                  <MessageParts message={message} />
                </MessageContent>
              </Message>
            ))
          )}

          {agent.status === "error" && agent.error ? (
            <Alert variant="destructive">
              <AlertTitle>Something went wrong</AlertTitle>
              <AlertDescription>{agent.error.message}</AlertDescription>
            </Alert>
          ) : null}

          {request ? (
            <div className="flex flex-col gap-3 rounded-lg border bg-muted/30 p-4">
              <p className="text-sm">{request.prompt}</p>
              {hitlError ? (
                <p className="text-destructive text-xs">{hitlError}</p>
              ) : null}
              <div className="flex flex-wrap gap-2">
                {(request.options ?? []).map((option) => (
                  <Button
                    disabled={isBusy}
                    key={option.id}
                    onClick={() => respondToRequest(option.id)}
                    size="sm"
                    variant={
                      option.style === "danger"
                        ? "destructive"
                        : option.style === "primary"
                          ? "default"
                          : "outline"
                    }
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            </div>
          ) : null}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>

      <div className="mx-auto w-full max-w-3xl shrink-0 p-4">
        <PromptInput onSubmit={handleSubmit}>
          <PromptInputBody>
            <PromptInputTextarea placeholder="Message the nus agent..." />
          </PromptInputBody>
          <PromptInputFooter>
            <PromptInputTools>
              <PromptInputButton
                onClick={() => {
                  setHitlError(null);
                  agent.reset();
                }}
              >
                <PlusIcon className="size-4" />
                New chat
              </PromptInputButton>
            </PromptInputTools>
            <PromptInputSubmit onStop={agent.stop} status={agent.status} />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  );
}
