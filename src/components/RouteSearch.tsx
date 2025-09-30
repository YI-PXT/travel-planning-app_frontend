import React, { useState, ChangeEvent, FormEvent } from "react";
import axios from "axios";
import "./RouteSearch.css";
import LogoImage from "../images/logo.png";

//
// 入力フォーム用の型定義
//
interface DestinationInput {
  id: number;
  name: string;
  stayTime: number;
  arrivalStart: string;
  arrivalEnd: string;
}

//
// レスポンス用の型定義
//
interface Transportation {
  departure_point: string;
  arrival_point: string;
  transportation: string;
  travel_time: string;
  fare: string;
}

interface RouteSegment {
  departure_point: string;
  arrival_point: string;
  departure_time: string;
  arrival_time: string;
  travel_time: string;
  fare: string;
  stay_duration?: string;
  transportation: Transportation[];
}

interface RouteSearchResponse {
  route: RouteSegment[];
  total_duration: string;
  total_fare: string;
}

const RouteSearch: React.FC = () => {
  // フォームの state
  const [startLocation, setStartLocation] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endLocation, setEndLocation] = useState("");
  const [endTime, setEndTime] = useState("");
  const [destinations, setDestinations] = useState<DestinationInput[]>([]);

  // 取得したJSONを格納
  const [searchResult, setSearchResult] = useState<RouteSearchResponse | null>(
    null
  );

  const [error, setError] = useState<string | null>(null);

  // 目的地カードを追加
  const handleAddDestination = () => {
    const nextId = destinations.length
      ? Math.max(...destinations.map((d) => d.id)) + 1
      : 1;
    setDestinations([
      ...destinations,
      { id: nextId, name: "", stayTime: 0, arrivalStart: "", arrivalEnd: "" },
    ]);
  };

  // 目的地カードを削除
  const handleRemoveDestination = (id: number) => {
    setDestinations(destinations.filter((d) => d.id !== id));
  };

  // 目的地入力の更新
  const handleDestinationChange = (
    id: number,
    field: keyof Omit<DestinationInput, "id">,
    value: string | number
  ) => {
    setDestinations(
      destinations.map((d) => (d.id === id ? { ...d, [field]: value } : d))
    );
  };

  // フォーム送信
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSearchResult(null);

    const payload = {
      startLocation,
      startTime,
      endLocation,
      endTime,
      destinations: destinations.map(({ id, ...rest }) => rest),
    };

    try {
      const res = await axios.post<RouteSearchResponse>(
        "/api/routes/search",
        payload
      );
      setSearchResult(res.data);
    } catch (err: any) {
      console.error(err);
      setError("検索中にエラーが発生しました。");
    }
  };

  return (
    <div className="container">
      <header>
        <img src={LogoImage} alt="ロゴ" className="logo" />
        <h1>ルート検索アプリ</h1>
      </header>

      <h2>最適なルートを検索</h2>

      <form onSubmit={handleSubmit}>
        <div className="flex">
          {/* 出発ブロック */}
          <div className="block">
            <label htmlFor="start-location">出発地</label>
            <input
              type="text"
              id="start-location"
              placeholder="例: 東京駅"
              value={startLocation}
              onChange={(e) => setStartLocation(e.target.value)}
              required
            />

            <label htmlFor="start-time">出発時間</label>
            <input
              type="time"
              id="start-time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
            />
          </div>

          {/* 到着ブロック */}
          <div className="block">
            <label htmlFor="end-location">到着地</label>
            <input
              type="text"
              id="end-location"
              placeholder="例: 渋谷駅"
              value={endLocation}
              onChange={(e) => setEndLocation(e.target.value)}
              required
            />

            <label htmlFor="end-time">到着予定時間</label>
            <input
              type="time"
              id="end-time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
            />
          </div>
        </div>

        {/* 目的地カード群 */}
        <div className="destinations">
          {destinations.map((dest) => (
            <div key={dest.id} className="destination-card">
              <label htmlFor={`dest-${dest.id}`} className="dest-label">
                目的地
              </label>
              <input
                type="text"
                id={`dest-${dest.id}`}
                placeholder="例: 浅草寺"
                value={dest.name}
                onChange={(e) =>
                  handleDestinationChange(dest.id, "name", e.target.value)
                }
                required
              />

              <div className="time-group">
                <div className="time-item">
                  <label htmlFor={`stay-${dest.id}`} className="dest-label">
                    滞在時間 (分)
                  </label>
                  <input
                    type="number"
                    id={`stay-${dest.id}`}
                    min={0}
                    placeholder="30"
                    value={dest.stayTime}
                    onChange={(e) =>
                      handleDestinationChange(
                        dest.id,
                        "stayTime",
                        Number(e.target.value)
                      )
                    }
                  />
                </div>

                <div className="time-item">
                  <label className="dest-label">到着時間</label>
                  <div className="arrival-group">
                    <input
                      type="time"
                      id={`arrival-start-${dest.id}`}
                      value={dest.arrivalStart}
                      onChange={(e) =>
                        handleDestinationChange(
                          dest.id,
                          "arrivalStart",
                          e.target.value
                        )
                      }
                    />
                    <span>～</span>
                    <input
                      type="time"
                      id={`arrival-end-${dest.id}`}
                      value={dest.arrivalEnd}
                      onChange={(e) =>
                        handleDestinationChange(
                          dest.id,
                          "arrivalEnd",
                          e.target.value
                        )
                      }
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="delete-btn"
                onClick={() => handleRemoveDestination(dest.id)}
              >
                ✕
              </button>
            </div>
          ))}

          <button
            type="button"
            className="add-destination"
            onClick={handleAddDestination}
          >
            ＋ 目的地を追加
          </button>
        </div>

        <button type="submit" className="btn-search">
          検索する
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {searchResult && (
        <div className="results">
          <h2>検索結果</h2>
          <p>
            合計所要時間: {searchResult.total_duration} ／ 合計運賃:{" "}
            {searchResult.total_fare}
          </p>

          <table className="result-table">
            <thead>
              <tr>
                <th>区間</th>
                <th>出発</th>
                <th>到着</th>
                <th>所要時間</th>
                <th>運賃</th>
                <th>滞在時間</th>
              </tr>
            </thead>
            <tbody>
              {searchResult.route.map((seg, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td>
                    {seg.departure_point} ({seg.departure_time})
                  </td>
                  <td>
                    {seg.arrival_point} ({seg.arrival_time})
                  </td>
                  <td>{seg.travel_time}</td>
                  <td>{seg.fare}</td>
                  <td>{seg.stay_duration ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {searchResult.route.map((seg, i) => (
            <div key={i} className="transport-list">
              <h4>区間 {i + 1} の乗換詳細</h4>
              <ul>
                {seg.transportation.map((t, j) => (
                  <li key={j}>
                    {t.departure_point}→{t.arrival_point}：{t.transportation}（
                    {t.travel_time} ／ {t.fare}）
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RouteSearch;
