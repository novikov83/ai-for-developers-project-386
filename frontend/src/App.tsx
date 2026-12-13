import { useEffect, useState } from "react";
import { Alert, Badge, Container, Group, Loader, Stack, Text, Title } from "@mantine/core";

type BackendStatus = "checking" | "ok" | "error";

export function App() {
  const [status, setStatus] = useState<BackendStatus>("checking");

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/health", { signal: controller.signal })
      .then((response) => {
        setStatus(response.ok ? "ok" : "error");
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setStatus("error");
        }
      });

    return () => controller.abort();
  }, []);

  return (
    <Container size="sm" py="xl">
      <Stack gap="md">
        <Title order={1}>Календарь звонков</Title>
        <Text c="dimmed">Сервис бронирования встреч</Text>
        <Group gap="xs">
          <Text>Бэкенд:</Text>
          {status === "checking" && <Loader size="sm" />}
          {status === "ok" && <Badge color="green">доступен</Badge>}
          {status === "error" && <Badge color="red">недоступен</Badge>}
        </Group>
        {status === "error" && (
          <Alert color="red" title="Нет связи с бэкендом">
            Запустите бэкенд: mise run dev
          </Alert>
        )}
      </Stack>
    </Container>
  );
}
