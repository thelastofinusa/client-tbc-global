import { Button, Flex, TextInput } from "@sanity/ui";
import { RotateCw } from "lucide-react";
import { type StringInputProps, set, unset } from "sanity";
import { generateProjectCode } from "~/sanity/lib/generator";

export function ProjectCodeInput(props: StringInputProps) {
  const { value, onChange, elementProps } = props;

  const handleRegenerate = () => {
    onChange(set(generateProjectCode(6, "PRJ")));
  };

  const handleClear = () => {
    onChange(unset());
  };

  return (
    <Flex gap={2} align="center">
      <Flex flex={1}>
        <TextInput
          {...elementProps}
          value={value ?? ""}
          onChange={(event) => {
            const next = event.currentTarget.value.toUpperCase();
            onChange(next ? set(next) : unset());
          }}
          placeholder="PRJ-52G7HI"
        />
      </Flex>
      <Button
        icon={RotateCw}
        text="Regenerate"
        mode="ghost"
        onClick={handleRegenerate}
      />
      {value ? (
        <Button
          text="Clear"
          mode="bleed"
          tone="caution"
          onClick={handleClear}
        />
      ) : null}
    </Flex>
  );
}
