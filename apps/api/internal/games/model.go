package games

import "time"

// single betting market belonging to a game.
type Market struct {
	ID        string    `json:"id"`
	Market    int       `json:"market"`
	PercentA  int       `json:"percent_a"`
	PercentB  int       `json:"percent_b"`
	TotalPool int       `json:"total_pool"`
	ClosesAt  time.Time `json:"closes_at"`
}

// game groups the markets for a single match.
type Game struct {
	ID      string   `json:"id"`
	Teams   Teams    `json:"teams"`
	Sport   string   `json:"sport"`
	Markets []Market `json:"markets"`
}

type Teams struct {
	TeamA string `json:"team_a"`
	TeamB string `json:"team_b"`
}
