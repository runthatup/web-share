import { BaseService } from "./base.service";

export interface LeaderboardUser {
  rank: number;
  user: {
    id: string;
    username: string;
    name: string;
    profileImageUrl: string | null;
    joinedAt: string | null;
  };
  result: {
    value: number;
    unit: string;
    updatedAt: string | null;
  };
  participation: {
    status: string;
    startedAt: string | null;
    endedAt: string | null;
    exitedEarly: boolean;
  };
}

export interface EventLeaderboard {
  event: {
    id: string;
    type: string;
    title?: string;
    endTime: string;
  };
  users: LeaderboardUser[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}

export class LeaderboardService extends BaseService {
	constructor() {
		// same-origin proxy → api-v2 /public/leaderboard (edge-cached, no CORS)
		super("");
	}

	async leaderboard(eventId: string, unit: "mi" | "km" = "mi", limit: number = 50, offset: number = 0): Promise<EventLeaderboard> {
		const resp = await this.client.get(
			`/api/leaderboard/${eventId}?limit=${limit}&offset=${offset}&unit=${unit}`
		)
		return resp.data
	}
}

export const leaderboardService = new LeaderboardService();
