import { INITIAL_TARGETS } from "../constants/targetData";
import useLocalStorage from "./useLocalStorage";

const TARGET_STORAGE_KEY = "uangjajan_targets_v1";

export default function useTargets() {
  const [targets, setTargets] = useLocalStorage(TARGET_STORAGE_KEY, INITIAL_TARGETS);

  function createTarget(newTarget) {
    setTargets((prev) => [...prev, newTarget]);
  }

  function updateTarget(updatedTarget) {
    if (!updatedTarget?.id) return;

    setTargets((prev) => prev.map((item) => (item.id === updatedTarget.id ? { ...item, ...updatedTarget } : item)));
  }

  function deleteTarget(targetId) {
    if (!targetId) return;

    setTargets((prev) => prev.filter((item) => item.id !== targetId));
  }

  return {
    targets,
    createTarget,
    updateTarget,
    deleteTarget,
  };
}
