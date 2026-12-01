package config_test

import (
	"log/slog"
	"reflect"
	"testing"

	"github.com/analopesdev/lembra/backend/internal/platform/config"
)

func lookup(m map[string]string) func(string) (string, bool) {
	return func(k string) (string, bool) { v, ok := m[k]; return v, ok }
}

func TestLoad(t *testing.T) {
	tests := []struct {
		name    string
		env     map[string]string
		want    config.Config
		wantErr bool
	}{
		{"padrões", map[string]string{}, config.Config{
			Env: "local", HTTPAddr: ":8080", LogLevel: slog.LevelInfo,
			S3Endpoint: "http://127.0.0.1:9000", S3Region: "us-east-1", S3Bucket: "lembra",
			S3AccessKey: "lembra", S3SecretKey: "lembra-secret", S3PathStyle: true,
			LocalUserID: "01900000-0000-7000-8000-000000000001",
			AuthSecret:  "local-development-only-secret-00000000",
			WebOrigins:  []string{"http://localhost:8081", "http://127.0.0.1:8081"},
			DatabaseURL: "postgres://lembra:lembra@localhost:5433/lembra?sslmode=disable",
		}, false},
		{"valores", map[string]string{"LEMBRA_ENV": "prod", "LEMBRA_HTTP_ADDR": ":9", "LEMBRA_LOG_LEVEL": "DEBUG", "LEMBRA_DATABASE_URL": "x"},
			config.Config{Env: "prod", HTTPAddr: ":9", LogLevel: slog.LevelDebug, DatabaseURL: "x", S3PathStyle: true}, false},
		{"nível inválido", map[string]string{"LEMBRA_LOG_LEVEL": "xx"}, config.Config{}, true},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := config.Load(lookup(tt.env))
			if (err != nil) != tt.wantErr {
				t.Fatalf("err = %v, wantErr %v", err, tt.wantErr)
			}
			if !reflect.DeepEqual(got, tt.want) {
				t.Fatalf("got %+v, want %+v", got, tt.want)
			}
		})
	}
}
