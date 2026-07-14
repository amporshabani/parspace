import { z } from "zod";

type FieldType = "string" | "email";

const invalidMessages: Record<FieldType, string> = {
  string: "باید رشته باشد",
  email: "فرمت ایمیل نامعتبر است",
};

export const requiredString = (requiredMsg: string, type: FieldType = "string") =>
  z[type]({
    error: (issue) => {
      const isEmpty = issue.input === undefined || issue.input === "";
      return isEmpty ? requiredMsg : invalidMessages[type];
    },
  });
