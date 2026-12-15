import { Button, Card, Stack, Text, Title } from "@mantine/core";
import type { Booking } from "./GuestBookingModal";
import { formatDateTime, formatTime, MOSCOW_TIME_ZONE } from "./zonedTime";

type GuestBookingConfirmationProps = {
  booking: Booking;
  timeZone: string;
};

export function GuestBookingConfirmation({ booking, timeZone }: GuestBookingConfirmationProps) {
  const start = Date.parse(booking.start);
  const end = Date.parse(booking.end);

  return (
    <Card withBorder w={440}>
      <Stack gap="sm">
        <Title order={1}>Встреча записана</Title>
        <Detail label="Тип встречи" value={booking.typeName} />
        <Detail label="Длительность" value={`${booking.duration} мин`} />
        <Detail label="Владелец" value={booking.ownerDisplayName} />
        <Detail
          label="Дата и время"
          value={`${formatDateTime(start, timeZone)} – ${formatTime(end, timeZone)}`}
        />
        <Detail
          label="Москва"
          value={`${formatDateTime(start, MOSCOW_TIME_ZONE)} – ${formatTime(end, MOSCOW_TIME_ZONE)}`}
        />
        <Detail label="Имя" value={booking.guestName} />
        <Detail label="Email" value={booking.guestEmail} />
        <Button component="a" href="/" variant="light">
          На главную
        </Button>
      </Stack>
    </Card>
  );
}

type DetailProps = {
  label: string;
  value: string;
};

function Detail({ label, value }: DetailProps) {
  return (
    <Stack gap={2}>
      <Text size="sm" c="dimmed">
        {label}
      </Text>
      <Text fw={500}>{value}</Text>
    </Stack>
  );
}
