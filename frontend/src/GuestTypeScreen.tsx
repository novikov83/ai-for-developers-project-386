import { useEffect, useState } from "react";
import { Alert, Button, Card, Group, Loader, Stack, Text, Title } from "@mantine/core";
import { apiRequest } from "./api";
import type { MeetingType } from "./MeetingTypes";

type OwnerState =
  | { status: "loading" }
  | { status: "ok"; displayName: string }
  | { status: "error" };

function useOwnerName() {
  const [state, setState] = useState<OwnerState>({ status: "loading" });
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let ignore = false;

    apiRequest<{ displayName: string }>("GET", "/guest/owner")
      .then((owner) => {
        if (!ignore) {
          setState({ status: "ok", displayName: owner.displayName });
        }
      })
      .catch(() => {
        if (!ignore) {
          setState({ status: "error" });
        }
      });

    return () => {
      ignore = true;
    };
  }, [retryCount]);

  const retry = () => {
    setState({ status: "loading" });
    setRetryCount((value) => value + 1);
  };

  return { state, retry };
}

type GuestTypeScreenProps = {
  type: MeetingType;
};

export function GuestTypeScreen({ type }: GuestTypeScreenProps) {
  const owner = useOwnerName();

  return (
    <Group align="flex-start" gap="lg">
      <Card withBorder w={280}>
        <Stack gap="sm">
          <Title order={1}>{type.name}</Title>
          <Text c="dimmed">{type.description}</Text>
          <Text size="sm">{type.duration} мин</Text>
          <OwnerSection state={owner.state} onRetry={owner.retry} />
        </Stack>
      </Card>
    </Group>
  );
}

type OwnerSectionProps = {
  state: OwnerState;
  onRetry: () => void;
};

function OwnerSection({ state, onRetry }: OwnerSectionProps) {
  if (state.status === "loading") {
    return <Loader size="sm" />;
  }

  if (state.status === "error") {
    return (
      <Alert color="red" title="Не удалось загрузить имя владельца">
        <Group>
          <Button variant="light" color="red" onClick={onRetry}>
            Повторить
          </Button>
        </Group>
      </Alert>
    );
  }

  return (
    <Stack gap={4}>
      <Text size="sm" c="dimmed">
        Владелец
      </Text>
      <Text fw={500}>{state.displayName}</Text>
    </Stack>
  );
}
