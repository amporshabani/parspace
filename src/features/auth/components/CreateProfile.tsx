import { type CreateProfileBody, CreateProfileSchema } from "@/features/auth/schemas/auth.schema";
import { LoadingButton } from "@/shared/components/common/LoadingButton";
import TextField from "@/shared/components/common/TextField";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { useCreateProfileMutation } from "../hooks/useCreateProfileMutation";
import { useAuthTempStore } from "../store/useAuthTempStore";
import { useImageUpload } from "@/shared/hooks/utils/useImageUpload";
import { ImageUploader } from "@/shared/components/common/ImageUploader";

const CreateProfile = () => {
  const email = useAuthTempStore((state) => state.email);
  const isNewUser = useAuthTempStore((state) => state.isNewUser);
  const navigate = useNavigate();

  const { mutate, isPending } = useCreateProfileMutation();

  const { file: avatarFile, preview, handleFileChange, removeFile } = useImageUpload();

  useEffect(() => {
    if (!isNewUser || !email) {
      navigate("/auth/login");
    }
  }, [navigate, isNewUser, email]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateProfileBody>({
    resolver: zodResolver(CreateProfileSchema),
    defaultValues: {
      email: email || "",
      firstName: "",
      lastName: "",
    },
  });

  const onSubmit = (data: CreateProfileBody) => {
    const formData = new FormData();
    formData.append("firstName", data.firstName);
    formData.append("email", email || data.email);

    if (data.lastName) {
      formData.append("lastName", data.lastName);
    }

    if (avatarFile) {
      formData.append("avatar", avatarFile);
    }

    mutate(formData, {
      onSuccess: () => navigate("/a"),
    });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold text-foreground">Complete your profile</h2>
        <p className="text-sm text-muted-foreground">Tell us a bit about yourself.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="flex flex-col items-center gap-2">
          <ImageUploader
            preview={preview}
            onChange={handleFileChange}
            onRemove={removeFile}
            disabled={isPending}
          />
          {errors.avatar && (
            <span className="text-xs font-medium text-destructive">
              {errors.avatar.message as string}
            </span>
          )}
        </div>

        <TextField
          name="firstName"
          register={register}
          placeholder="Parsa"
          error={errors.firstName?.message}
          label="First name"
          placeholderPosition="text-left"
          dir="ltr"
        />

        <TextField
          name="lastName"
          register={register}
          placeholder="Nami"
          error={errors.lastName?.message}
          label="Last name"
          placeholderPosition="text-left"
          dir="ltr"
        />

        <LoadingButton
          type="submit"
          loading={isPending}
          disabled={isPending}
          className="w-full rounded-sm"
        >
          Finish & start chatting
        </LoadingButton>
      </form>
    </div>
  );
};

export default CreateProfile;
