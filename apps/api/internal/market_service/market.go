//here we write to redis and db(same time) after any bet request comes
//user if bets it comes here goes to bets db updates(maths whatever)
//after betting the percentages should be pushed into market prob db + redis and fast refresh for frontend too
//after betting the pool also changes and should be pushed market pool db + redis

//bets -> bets table + calculations
//calculations -> db + redis for percentage + pool

package market_services

import "github.com/redis/go-redis/v9"

type Pool struct {
	Pool1 string //marshal it later from decimal to json.number to json.marshal for raw
	Pool2 string
}

type Percentages struct {
	M1N1 string
	M1N2 string
	M2N1 string
	M2N2 string
}

type Pairs struct {
	Pool        Pool
	Percentages Percentages
}

func Marketservice(rdb *redis.Client) {

	// videoBytes, err := json.Marshal(video)
	// if err != nil {
	// 	panic(err)
	// }
	// err = redisClient.Set(ctx, video.Id, videoBytes, 0).Err()
	// if err != nil {
	// 	panic(err)
	// }
}
