import type React from "react";

import Scroll from "@ven-app/core.ui/scroll-area";

export function MediaShelf({
	label,
	children,
}: {
	children: React.JSX.Element;
	label: string;
}) {
	return (
		<>
			<div className="gap-1.5 px-6 py-3">
				<h3 className="leading-none font-semibold text-xl">{label}</h3>
			</div>
			<Scroll.Area className="mx-6">
				<div className="flex space-x-4 pb-3">{children}</div>
				<Scroll.Bar orientation="horizontal" />
			</Scroll.Area>
		</>
	);
}
