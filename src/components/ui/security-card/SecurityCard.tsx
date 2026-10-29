import Box from "carbon-react/lib/components/box";
import Card from "carbon-react/lib/components/card";
import Icon from "carbon-react/lib/components/icon";
import Typography from "carbon-react/lib/components/typography";
import { useEffect, useState } from "react";
import useSound from "use-sound";

import { useToast } from "../../../context/ToastContext";
import styles from "./SecurityCard.module.css";

const SecurityCard = () => {
  const [state, setState] = useState<"locked" | "unlocked">("locked");
  const toast = useToast();

  const [lock] = useSound("/sounds/lock.mp3", {
    volume: 0.25,
  });
  const [unlock] = useSound("/sounds/unlock.mp3", {
    volume: 0.25,
  });

  useEffect(() => {
    if (state === "locked") lock();
    if (state === "unlocked") unlock();
  }, [state, lock, unlock]);

  return (
    <Card roundness="moderate" spacing="medium">
      <Box display="flex">
        <Box flexGrow={1}>
          <Typography variant="h1">Connect Your Bank</Typography>
        </Box>
        <Box display="flex" flexGrow={1} justifyContent="flex-end">
          <Icon type={state === "locked" ? "locked" : "unlocked"} />
        </Box>
      </Box>
      <Box display="flex" pb="24px" pt="24px">
        <Box>
          <Typography>
            For security purposes, connecting your bank is currently locked.
            Click the blue square to unlock this functionality.
          </Typography>
          <div className={styles.container}>
            <div
              tabIndex={0}
              role="button"
              onClick={() => {
                setState("locked");
                toast.error("Bank connection locked");
              }}
              className={styles.circle}
            ></div>
            <div
              tabIndex={0}
              role="button"
              onClick={() => {
                setState("unlocked");
                toast.success("Bank connection unlocked");
              }}
              className={styles.square}
            ></div>
            <div
              tabIndex={0}
              role="button"
              onClick={() => {
                setState("locked");
                toast.error("Bank connection locked");
              }}
              className={styles.triangle}
            ></div>
          </div>
        </Box>
      </Box>
    </Card>
  );
};

export default SecurityCard;
