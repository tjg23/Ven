import { Avatar as AvatarPrimitive } from "radix-ui";
import type * as React from "react";

import { cn } from "#functions/utils.ts";

function AvatarBase({
	className,
	...props
}: React.ComponentProps<typeof AvatarPrimitive.Root>) {
	return (
		<AvatarPrimitive.Root
			className={cn(
				"relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full",
				className,
			)}
			{...props}
		/>
	);
}

function AvatarImage({
	className,
	...props
}: React.ComponentProps<typeof AvatarPrimitive.Image>) {
	return (
		<AvatarPrimitive.Image
			className={cn("aspect-square h-full w-full", className)}
			{...props}
		/>
	);
}

function AvatarFallback({
	className,
	...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
	return (
		<AvatarPrimitive.Fallback
			className={cn(
				"flex h-full w-full items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800",
				className,
			)}
			{...props}
		/>
	);
}

function Avatar({
	src,
	alt,
	fallback,
	className,
	...props
}: {
	src?: string;
	alt?: string;
	fallback?: string;
	className?: string;
}) {
	return (
		<AvatarBase className={className} {...props}>
			<AvatarImage src={src} alt={alt} />
			<AvatarFallback>{fallback}</AvatarFallback>
		</AvatarBase>
	);
}

export { AvatarBase, AvatarImage, AvatarFallback, Avatar };
export default Avatar;
