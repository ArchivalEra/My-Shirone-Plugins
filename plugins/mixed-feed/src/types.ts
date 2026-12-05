export interface MomentAuthor {
	name: string;
	avatar: string;
	avatarSrcset?: string;
	avatarWidth?: number;
	avatarHeight?: number;
	url: string;
}

export type PostFeedItem<TPost = unknown> = {
	type: "post";
	id: string;
	pinned: boolean;
	published: Date;
	data: TPost;
};

export type MomentFeedItem<TMoment = unknown> = {
	type: "moment";
	id: string;
	pinned: boolean;
	published: Date;
	data: TMoment;
};

export type FeedItem<TPost = unknown, TMoment = unknown> =
	| PostFeedItem<TPost>
	| MomentFeedItem<TMoment>;

export type MomentTileVariant = "single" | "pair" | "mosaic" | "trio";

export interface MomentTileLayout {
	variant: MomentTileVariant;
	visibleCount: number;
	remainder: number;
}

export interface MergeFeedOptions<TPost, TMoment> {
	getPostId?: (post: TPost) => string;
	getPostPinned?: (post: TPost) => boolean;
	getPostPublished?: (post: TPost) => Date | string | number;
	getMomentId?: (moment: TMoment) => string;
	getMomentPinned?: (moment: TMoment) => boolean;
	getMomentPublished?: (moment: TMoment) => Date | string | number;
}
