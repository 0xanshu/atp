package games

import (
	"context"
	"time"
)

type Store interface {
	List(ctx context.Context) ([]Game, error)
}

type MemoryStore struct {
	games []Game
}

func NewMemoryStore() *MemoryStore {
	return &MemoryStore{games: seedGames()}
}

func (s *MemoryStore) List(_ context.Context) ([]Game, error) {
	return s.games, nil
}

func seedGames() []Game {
	return []Game{
		{
			ID: "1",
			Teams: Teams{
				TeamA: "Arsenal",
				TeamB: "Chelsea",
			},
			Sport: "Football",
			Markets: []Market{
				{
					ID:        "game-1-1",
					Market:    1,
					PercentA:  9,
					PercentB:  91,
					TotalPool: 1013,
					ClosesAt:  time.Now().Add(time.Minute * 90),
				},
				{
					ID:        "game-1-2",
					Market:    2,
					PercentA:  42,
					PercentB:  58,
					TotalPool: 2001,
					ClosesAt:  time.Now().Add(time.Minute * 90),
				},
			},
		},
		{
			ID: "2",
			Teams: Teams{
				TeamA: "Lakers",
				TeamB: "Celtics",
			},
			Sport: "Basketball",
			Markets: []Market{
				{
					ID:        "game-2-1",
					Market:    1,
					PercentA:  63,
					PercentB:  37,
					TotalPool: 4820,
					ClosesAt:  time.Now().Add(time.Minute * 60),
				},
				{
					ID:        "game-2-2",
					Market:    2,
					PercentA:  55,
					PercentB:  45,
					TotalPool: 1290,
					ClosesAt:  time.Now().Add(time.Minute * 60),
				},
			},
		},
		{
			ID: "3",
			Teams: Teams{
				TeamA: "Yankees",
				TeamB: "Red Sox",
			},
			Sport: "Baseball",
			Markets: []Market{
				{
					ID:        "game-3-1",
					Market:    1,
					PercentA:  41,
					PercentB:  59,
					TotalPool: 764,
					ClosesAt:  time.Now().Add(time.Minute * 50),
				},
				{
					ID:        "game-3-2",
					Market:    2,
					PercentA:  72,
					PercentB:  28,
					TotalPool: 3120,
					ClosesAt:  time.Now().Add(time.Minute * 50),
				},
			},
		},
		{
			ID: "4",
			Teams: Teams{
				TeamA: "Real Madrid",
				TeamB: "Barcelona",
			},
			Sport: "Football",
			Markets: []Market{
				{
					ID:        "game-4-1",
					Market:    1,
					PercentA:  54,
					PercentB:  46,
					TotalPool: 6420,
					ClosesAt:  time.Now().Add(time.Minute * 80),
				},
				{
					ID:        "game-4-2",
					Market:    2,
					PercentA:  38,
					PercentB:  62,
					TotalPool: 2180,
					ClosesAt:  time.Now().Add(time.Minute * 80),
				},
			},
		},
		{
			ID: "5",
			Teams: Teams{
				TeamA: "Warriors",
				TeamB: "Bulls",
			},
			Sport: "Basketball",
			Markets: []Market{
				{
					ID:        "game-5-1",
					Market:    1,
					PercentA:  61,
					PercentB:  39,
					TotalPool: 3890,
					ClosesAt:  time.Now().Add(time.Minute * 73),
				},
				{
					ID:        "game-5-2",
					Market:    2,
					PercentA:  47,
					PercentB:  53,
					TotalPool: 1745,
					ClosesAt:  time.Now().Add(time.Minute * 73),
				},
			},
		},
	}
}
